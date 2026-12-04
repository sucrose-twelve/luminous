"use server"

import {
  and,
  arrayContains,
  asc,
  count,
  desc,
  eq,
  gte,
  lt,
  notInArray,
  sql,
  type SQL
} from "drizzle-orm"
import { pick } from "es-toolkit"
import { z } from "zod"

import { seasonSearch, seasonSearchRank } from "@/actions/contents/search"
import { readEpisodeCounts, withEpisodeCounts } from "@/actions/episodes/read"
import {
  ADULT_KINDS,
  ALL_KINDS,
  AUDIO_LANGUAGES,
  DEFAULT_SORT,
  SEASONALS
} from "@/constants"
import { db, schema } from "@/drizzle"
import { contentColumns, seasonColumns } from "@/drizzle/table-columns"
import { lastPageOf, toPagination, withPagination } from "@/drizzle/utils"
import { audiosOf } from "@/libs/season"

import { releasedRange } from "../utils"
import { browseValidator, type BrowseValidator } from "../validator.zod"

/**
 * Lists seasons (each with its content) for the browse page: filtered, sorted, and paginated.
 *
 * One row is one season, because posters, status, and release dates belong to seasons. Not cached: every
 * filter combination would be its own cache entry, and the query is cheap for a home catalogue.
 *
 * @param input - Browse filters, validated with `browseValidator`
 * @returns `{ ok: true, data: Pagination<…> }`, or `{ ok: false, errors }` for invalid input. A page past the
 * end is clamped to the last page.
 */
export async function readBrowse(input: unknown) {
  const parsed = browseValidator.safeParse(input)
  if (!parsed.success) {
    return { ok: false as const, errors: z.flattenError(parsed.error).fieldErrors }
  }

  const { page, take } = parsed.data
  const where = and(...browseFilters(parsed.data))
  const orderBy = browseOrder(parsed.data)

  const readPage = (pageNo: number) =>
    withPagination(
      db
        .select({
          season: pick(seasonColumns, [
            "id",
            "kind",
            "seasonNo",
            "title",
            "status",
            "releasedOn"
          ]),
          content: pick(contentColumns, [
            "id",
            "slug",
            "kind",
            "title",
            "altTitles",
            "source",
            "genres"
          ]),
          sources: schema.seasons.sources
        })
        .from(schema.seasons)
        .innerJoin(schema.contents, eq(schema.seasons.contentId, schema.contents.id))
        .where(where)
        .orderBy(...orderBy)
        .$dynamic(),
      pageNo,
      take
    )

  /**
   * Count and rows run together; only a jump past the last page pays for a second read.
   */
  const [[{ total }], rows] = await Promise.all([
    db
      .select({ total: count() })
      .from(schema.seasons)
      .innerJoin(schema.contents, eq(schema.seasons.contentId, schema.contents.id))
      .where(where),
    readPage(page)
  ])

  const currentPage = Math.min(page, lastPageOf(total, take))
  const pageRows = currentPage === page ? rows : await readPage(currentPage)

  const episodeCounts = await readEpisodeCounts(pageRows.map((row) => row.season.id))

  /**
   * `sources` holds file paths, so only each audio's language and dub flag leave this action, with how many
   * episodes have a track in that language.
   */
  const data = pageRows.map(({ sources, ...row }) => ({
    ...row,
    audios: withEpisodeCounts(row.season.id, audiosOf(sources), episodeCounts)
  }))

  return { ok: true as const, data: toPagination(data, total, currentPage, take) }
}

export type BrowseItem = Extract<
  Awaited<ReturnType<typeof readBrowse>>,
  { ok: true }
>["data"]["data"][number]

/**
 * Builds the `where` conditions; filters that aren't set add nothing.
 */
function browseFilters({
  kind,
  source,
  genres,
  seasonal,
  year,
  status,
  audio,
  search
}: BrowseValidator) {
  const filters: SQL[] = []

  if (kind !== ALL_KINDS) {
    filters.push(eq(schema.contents.kind, kind))
  } else {
    filters.push(notInArray(schema.contents.kind, ADULT_KINDS))
  }

  if (source) filters.push(eq(schema.contents.source, source))
  if (genres.length) filters.push(arrayContains(schema.contents.genres, genres))
  if (status) filters.push(eq(schema.seasons.status, status))

  if (year) {
    const [from, to] = releasedRange(year, seasonal)
    filters.push(gte(schema.seasons.releasedOn, from), lt(schema.seasons.releasedOn, to))
  } else if (seasonal) {
    filters.push(
      sql`extract(quarter from ${schema.seasons.releasedOn}) = ${SEASONALS.indexOf(seasonal) + 1}`
    )
  }

  if (audio) {
    const source = { language: AUDIO_LANGUAGES[audio] }
    filters.push(sql`${schema.seasons.sources} @> ${JSON.stringify([source])}::jsonb`)
  }

  if (search) {
    const searches = seasonSearch(search)
    if (searches) filters.push(searches)
  }

  return filters
}

/**
 * Builds the `order by`. `releasedOn` sorts `nulls last` to match `seasons_released_on_index` (the column is
 * required, so it never is null), and `seasons.id` breaks ties so offset pagination never repeats or skips a row.
 *
 * `relevance` (best match first, `order` ignored) is the default while searching; without a search it falls
 * back to `DEFAULT_SORT`. `updated` puts seasons that were never updated (no tracks imported yet) last, newest
 * release first.
 */
function browseOrder({ sort, order, search }: BrowseValidator) {
  const direction = order === "asc" ? asc : desc
  const sortBy = sort ?? (search ? "relevance" : DEFAULT_SORT)

  if (sortBy === "updated") {
    return [
      order === "asc"
        ? sql`${schema.seasons.updatedAt} asc nulls last`
        : sql`${schema.seasons.updatedAt} desc nulls last`,
      sql`${schema.seasons.releasedOn} desc nulls last`,
      asc(schema.seasons.id)
    ]
  }

  if (sortBy === "relevance" && search) {
    return [
      seasonSearchRank(search),
      sql`${schema.seasons.releasedOn} desc nulls last`,
      asc(schema.seasons.id)
    ]
  }

  if (sortBy === "title") {
    return [
      direction(schema.contents.title),
      asc(schema.seasons.releasedOn),
      asc(schema.seasons.id)
    ]
  }

  return [
    order === "asc"
      ? sql`${schema.seasons.releasedOn} asc nulls last`
      : sql`${schema.seasons.releasedOn} desc nulls last`,
    asc(schema.contents.title),
    asc(schema.seasons.id)
  ]
}
