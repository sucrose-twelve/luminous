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
import { alias } from "drizzle-orm/pg-core"
import { pick } from "es-toolkit"
import { z } from "zod"

import { withAuth } from "@/actions/auth"
import { readEpisodeCounts, withEpisodeCounts } from "@/actions/episodes/read"
import { nextEpisodeAfter } from "@/actions/watch-history/read"
import { ADULT_KINDS, LIBRARY_KIND_FILTERS, WATCHLIST_PAGE_SIZE } from "@/constants"
import { db, schema } from "@/drizzle"
import { contentColumns, seasonColumns, watchlistColumns } from "@/drizzle/table-columns"
import { lastPageOf, toPagination, withPagination } from "@/drizzle/utils"
import { audiosOf } from "@/libs/season"

import { watchlistValidator, type WatchlistValidator } from "../validator.zod"

const historyEpisodes = alias(schema.episodes, "history_episodes")
const historySeasons = alias(schema.seasons, "history_seasons")
const latestSeasons = alias(schema.seasons, "latest_seasons")

/**
 * The episode after the account's last one, once that one is finished.
 */
const nextEpisode = nextEpisodeAfter(historyEpisodes, historySeasons)

/**
 * The content's latest season by release date (`seasons_content_released_on_index`), for a content the
 * account hasn't watched yet.
 */
const latestSeason = db
  .select({ id: sql<string>`${latestSeasons.id}`.as("latest_season_id") })
  .from(latestSeasons)
  .where(eq(latestSeasons.contentId, schema.watchlists.contentId))
  .orderBy(
    desc(latestSeasons.releasedOn),
    desc(latestSeasons.createdAt),
    desc(latestSeasons.id)
  )
  .limit(1)
  .as("latest_season")

/**
 * The account's history row of the content, if any.
 */
const historyOfEntry = and(
  eq(schema.watchHistories.accountId, schema.watchlists.accountId),
  eq(schema.watchHistories.contentId, schema.watchlists.contentId)
)

/**
 * The season a card shows: the season of the episode to continue (the next one after a finished episode,
 * otherwise the last watched one), or the latest season when the content hasn't been watched yet.
 */
const shownSeason = eq(
  schema.seasons.id,
  sql`coalesce(${nextEpisode.seasonId}, ${historyEpisodes.seasonId}, ${latestSeason.id})`
)

/**
 * Picked outside the `withAuth` callback: inline, TypeScript infers `pick`'s keys from the callback's generic
 * return type and types the row as the whole table.
 *
 * The history and next-episode fields are flat: they come from left joins, so each one is `null` without a
 * history row (or without a next episode).
 */
const watchlistFields = {
  watchlist: pick(watchlistColumns, ["id", "status", "rating", "isFavorite"]),
  content: pick(contentColumns, ["id", "kind", "title", "altTitles"]),
  season: pick(seasonColumns, ["id", "kind", "seasonNo", "title", "status"]),
  sources: schema.seasons.sources,
  historyEpisodeId: schema.watchHistories.episodeId,
  historyPosition: schema.watchHistories.positionSeconds,
  historyDuration: schema.watchHistories.durationSeconds,
  historyCompletedAt: schema.watchHistories.completedAt,
  historyEpisodeNo: historyEpisodes.episodeNo,
  historyEpisodeKind: historyEpisodes.kind,
  historyEpisodeTitle: historyEpisodes.title,
  nextEpisodeId: nextEpisode.id,
  nextEpisodeNo: nextEpisode.episodeNo,
  nextEpisodeKind: nextEpisode.kind,
  nextEpisodeTitle: nextEpisode.title
}

/**
 * Lists the signed-in account's watchlist, one row per content: filtered by kind, status, and favorite,
 * sorted, and paginated. Per-user, so not cached.
 *
 * Each row carries the season to show (with its audios and episode counts), the account's last watched
 * episode of the content, and the next one once that one is finished, so the card can offer to continue. No file path leaves the reader.
 *
 * @param input - Filters, validated with `watchlistValidator`
 * @returns `{ ok: true, data: Pagination<…> }`, or `{ ok: false, errors }` for invalid input. A page past the
 * end is clamped to the last page.
 */
export const readWatchlists = withAuth(async (account, input: unknown) => {
  const parsed = watchlistValidator.safeParse(input)
  if (!parsed.success) {
    return { ok: false as const, errors: z.flattenError(parsed.error).fieldErrors }
  }

  const { page } = parsed.data
  const where = and(
    eq(schema.watchlists.accountId, account.id),
    ...watchlistFilters(parsed.data)
  )
  const orderBy = watchlistOrder(parsed.data)

  const readPage = (pageNo: number) =>
    withPagination(
      db
        .select(watchlistFields)
        .from(schema.watchlists)
        .innerJoin(schema.contents, eq(schema.watchlists.contentId, schema.contents.id))
        .leftJoin(schema.watchHistories, historyOfEntry)
        .leftJoin(
          historyEpisodes,
          eq(historyEpisodes.id, schema.watchHistories.episodeId)
        )
        .leftJoin(historySeasons, eq(historySeasons.id, historyEpisodes.seasonId))
        .leftJoinLateral(nextEpisode, sql`true`)
        .leftJoinLateral(latestSeason, sql`true`)
        .innerJoin(schema.seasons, shownSeason)
        .where(where)
        .orderBy(...orderBy)
        .$dynamic(),
      pageNo,
      WATCHLIST_PAGE_SIZE
    )

  /**
   * Count and rows run together; only a jump past the last page pays for a second read. The count takes the
   * same joins, so a content without any season drops out of both.
   */
  const [[{ total }], rows] = await Promise.all([
    db
      .select({ total: count() })
      .from(schema.watchlists)
      .innerJoin(schema.contents, eq(schema.watchlists.contentId, schema.contents.id))
      .leftJoin(schema.watchHistories, historyOfEntry)
      .leftJoin(historyEpisodes, eq(historyEpisodes.id, schema.watchHistories.episodeId))
      .leftJoin(historySeasons, eq(historySeasons.id, historyEpisodes.seasonId))
      .leftJoinLateral(nextEpisode, sql`true`)
      .leftJoinLateral(latestSeason, sql`true`)
      .innerJoin(schema.seasons, shownSeason)
      .where(where),
    readPage(page)
  ])

  const currentPage = Math.min(page, lastPageOf(total, WATCHLIST_PAGE_SIZE))
  const pageRows = currentPage === page ? rows : await readPage(currentPage)
  const episodeCounts = await readEpisodeCounts(pageRows.map((row) => row.season.id))

  /**
   * `sources` holds file paths, so only each audio's language, dub flag, and episode count leave this action.
   */
  const data = pageRows.map(({ sources, ...row }) => ({
    ...row,
    audios: withEpisodeCounts(row.season.id, audiosOf(sources), episodeCounts)
  }))

  return {
    ok: true as const,
    data: toPagination(data, total, currentPage, WATCHLIST_PAGE_SIZE)
  }
})

export type WatchlistRow = Extract<
  Awaited<ReturnType<typeof readWatchlists>>,
  { ok: true }
>["data"]["data"][number]

/**
 * Whether the signed-in account has anything on its watchlist, whatever the filters. The layout shows the
 * toolbar only then. Per-user, so not cached.
 *
 * @returns `true` when at least one row exists
 */
export const readHasWatchlist = withAuth(async (account) => {
  const [row] = await db
    .select({ id: schema.watchlists.id })
    .from(schema.watchlists)
    .where(eq(schema.watchlists.accountId, account.id))
    .limit(1)

  return row !== undefined
})

/**
 * Builds the `where` conditions; filters that aren't set add nothing.
 */
function watchlistFilters({ kind, status, favorite }: WatchlistValidator) {
  const filters: SQL[] = []

  if (kind) filters.push(inArray(schema.contents.kind, LIBRARY_KIND_FILTERS[kind]))
  else filters.push(notInArray(schema.contents.kind, ADULT_KINDS))

  if (status) filters.push(eq(schema.watchlists.status, status))
  if (favorite) filters.push(eq(schema.watchlists.isFavorite, true))

  return filters
}

/**
 * Builds the `order by`. The row ID breaks ties so offset pagination never repeats or skips a row; unrated
 * titles sort after rated ones.
 */
function watchlistOrder({ sort }: WatchlistValidator) {
  if (sort === "title") {
    return [asc(schema.contents.title), asc(schema.watchlists.id)]
  }

  if (sort === "rating") {
    return [
      sql`${schema.watchlists.rating} desc nulls last`,
      desc(schema.watchlists.createdAt),
      asc(schema.watchlists.id)
    ]
  }

  return [desc(schema.watchlists.createdAt), asc(schema.watchlists.id)]
}
