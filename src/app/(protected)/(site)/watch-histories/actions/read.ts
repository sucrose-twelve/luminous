import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  notInArray,
  sql,
  type SQL
} from "drizzle-orm"
import { pick } from "es-toolkit"
import { z } from "zod"

import { withAuth } from "@/actions/auth"
import { nextEpisodeAfter } from "@/actions/watch-history/read"
import {
  ADULT_KINDS,
  HISTORY_PAGE_SIZE,
  LIBRARY_KIND_FILTERS,
  ON_HOLD_AFTER_DAYS,
  type HistoryStatus
} from "@/constants"
import { db, schema } from "@/drizzle"
import {
  contentColumns,
  episodeColumns,
  seasonColumns,
  watchHistoryColumns
} from "@/drizzle/table-columns"
import { lastPageOf, toPagination, withPagination } from "@/drizzle/utils"

import { historyValidator, type HistoryValidator } from "../validator.zod"

const nextEpisode = nextEpisodeAfter(schema.episodes, schema.seasons)

/**
 * A row's status, derived rather than stored: `completed_at` only says the saved episode is finished, so the
 * content counts as completed when no episode comes after it.
 */
const historyStatus = sql<HistoryStatus>`case
  when ${schema.watchHistories.completedAt} is not null and ${nextEpisode.id} is null then 'completed'
  when ${schema.watchHistories.watchedAt} < now() - make_interval(days => ${ON_HOLD_AFTER_DAYS}) then 'on_hold'
  else 'watching'
end`

/**
 * Picked outside the `withAuth` callback: inline, TypeScript infers `pick`'s keys from the callback's generic
 * return type and types the row as the whole table.
 */
const historyFields = {
  history: pick(watchHistoryColumns, [
    "id",
    "positionSeconds",
    "durationSeconds",
    "completedAt",
    "watchedAt"
  ]),
  episode: pick(episodeColumns, ["id", "episodeNo", "kind", "title"]),
  season: pick(seasonColumns, ["id", "kind", "seasonNo", "title"]),
  content: pick(contentColumns, ["id", "kind", "title", "altTitles"]),
  next: {
    id: nextEpisode.id,
    episodeNo: nextEpisode.episodeNo,
    kind: nextEpisode.kind,
    title: nextEpisode.title,
    seasonId: nextEpisode.seasonId,
    seasonKind: nextEpisode.seasonKind,
    seasonNo: nextEpisode.seasonNo,
    seasonTitle: nextEpisode.seasonTitle,
    duration: nextEpisode.duration
  },
  status: historyStatus
}

/**
 * Lists the signed-in account's watch history, one row per content: filtered by kind and status, sorted, and
 * paginated. Per-user, so not cached.
 *
 * Each row carries the saved episode and, when that episode is finished, the next one (`next`), so the page can
 * offer it without another query. No file path leaves the reader.
 *
 * @param input - Filters, validated with `historyValidator`
 * @returns `{ ok: true, data: Pagination<…> }`, or `{ ok: false, errors }` for invalid input. A page past the
 * end is clamped to the last page.
 */
export const readWatchHistories = withAuth(async (account, input: unknown) => {
  const parsed = historyValidator.safeParse(input)
  if (!parsed.success) {
    return { ok: false as const, errors: z.flattenError(parsed.error).fieldErrors }
  }

  const { page } = parsed.data
  const where = and(
    eq(schema.watchHistories.accountId, account.id),
    ...historyFilters(parsed.data)
  )
  const orderBy = historyOrder(parsed.data)

  const readPage = (pageNo: number) =>
    withPagination(
      db
        .select(historyFields)
        .from(schema.watchHistories)
        .innerJoin(
          schema.episodes,
          eq(schema.watchHistories.episodeId, schema.episodes.id)
        )
        .innerJoin(schema.seasons, eq(schema.episodes.seasonId, schema.seasons.id))
        .innerJoin(
          schema.contents,
          eq(schema.watchHistories.contentId, schema.contents.id)
        )
        .leftJoinLateral(nextEpisode, sql`true`)
        .where(where)
        .orderBy(...orderBy)
        .$dynamic(),
      pageNo,
      HISTORY_PAGE_SIZE
    )

  /**
   * Count and rows run together; only a jump past the last page pays for a second read. The count needs the
   * same joins, since the status filter reads the next episode.
   */
  const [[{ total }], rows] = await Promise.all([
    db
      .select({ total: count() })
      .from(schema.watchHistories)
      .innerJoin(schema.episodes, eq(schema.watchHistories.episodeId, schema.episodes.id))
      .innerJoin(schema.seasons, eq(schema.episodes.seasonId, schema.seasons.id))
      .innerJoin(schema.contents, eq(schema.watchHistories.contentId, schema.contents.id))
      .leftJoinLateral(nextEpisode, sql`true`)
      .where(where),
    readPage(page)
  ])

  const currentPage = Math.min(page, lastPageOf(total, HISTORY_PAGE_SIZE))
  const pageRows = currentPage === page ? rows : await readPage(currentPage)

  /**
   * Drizzle doesn't null a nested object whose fields come from a left-joined subquery: without a next
   * episode it returns `next` with every field `null`, so collapse that to `null` here.
   */
  const data = pageRows.map(({ next, ...row }) => ({
    ...row,
    next: next.id === null ? null : next
  }))

  return {
    ok: true as const,
    data: toPagination(data, total, currentPage, HISTORY_PAGE_SIZE)
  }
})

export type HistoryRow = Extract<
  Awaited<ReturnType<typeof readWatchHistories>>,
  { ok: true }
>["data"]["data"][number]

/**
 * Whether the signed-in account has any watch history, whatever the filters. The layout shows the toolbar
 * only then. Per-user, so not cached.
 *
 * @returns `true` when at least one row exists
 */
export const readHasWatchHistory = withAuth(async (account) => {
  const [row] = await db
    .select({ id: schema.watchHistories.id })
    .from(schema.watchHistories)
    .where(eq(schema.watchHistories.accountId, account.id))
    .limit(1)

  return row !== undefined
})

/**
 * Builds the `where` conditions; filters that aren't set add nothing.
 */
function historyFilters({ kind, status }: HistoryValidator) {
  const filters: SQL[] = []

  if (kind) filters.push(inArray(schema.contents.kind, LIBRARY_KIND_FILTERS[kind]))
  else filters.push(notInArray(schema.contents.kind, ADULT_KINDS))

  if (status) filters.push(sql`${historyStatus} = ${status}`)

  return filters
}

/**
 * Builds the `order by`. `recent` and `oldest` follow `watch_histories_account_watched_at_index`, and the row
 * ID breaks ties so offset pagination never repeats or skips a row.
 */
function historyOrder({ sort }: HistoryValidator) {
  if (sort === "title") {
    return [
      asc(schema.contents.title),
      desc(schema.watchHistories.watchedAt),
      asc(schema.watchHistories.id)
    ]
  }

  return [
    sort === "oldest"
      ? asc(schema.watchHistories.watchedAt)
      : desc(schema.watchHistories.watchedAt),
    asc(schema.watchHistories.id)
  ]
}
