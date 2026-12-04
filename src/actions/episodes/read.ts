import { count, eq, inArray } from "drizzle-orm"

import type { Locales } from "@/constants/enum"
import { db, schema } from "@/drizzle"

/**
 * Counts, per season and audio language, the episodes that have a track in that language. `tracks` holds one
 * track per episode per language, so counting tracks counts episodes.
 *
 * @param seasonIds - The seasons to count, e.g. one page of cards
 * @returns Counts keyed by `<seasonId>:<language>`; a language without any track has no key
 */
export async function readEpisodeCounts(seasonIds: string[]) {
  if (!seasonIds.length) return new Map<string, number>()

  const rows = await db
    .select({
      seasonId: schema.episodes.seasonId,
      language: schema.tracks.language,
      total: count()
    })
    .from(schema.tracks)
    .innerJoin(schema.episodes, eq(schema.tracks.episodeId, schema.episodes.id))
    .where(inArray(schema.episodes.seasonId, seasonIds))
    .groupBy(schema.episodes.seasonId, schema.tracks.language)

  return new Map(rows.map((row) => [`${row.seasonId}:${row.language}`, row.total]))
}

export type EpisodeCounts = Awaited<ReturnType<typeof readEpisodeCounts>>

/**
 * Adds each audio's episode count from `readEpisodeCounts`: `0` for a language with no track yet.
 *
 * @param seasonId - The season the audios belong to
 * @param audios - The season's audios, e.g. from `audiosOf`
 * @param counts - `readEpisodeCounts` for a set of seasons that includes this one
 */
export function withEpisodeCounts<T extends { language: Locales }>(
  seasonId: string,
  audios: readonly T[],
  counts: EpisodeCounts
) {
  return audios.map((audio) => ({
    ...audio,
    episodeCount: counts.get(`${seasonId}:${audio.language}`) ?? 0
  }))
}
