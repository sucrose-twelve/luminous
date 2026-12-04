import { and, asc, eq, isNotNull, sql } from "drizzle-orm"
import { alias, type PgColumn } from "drizzle-orm/pg-core"

import { db, schema } from "@/drizzle"

const nextEpisodes = alias(schema.episodes, "next_episodes")
const nextSeasons = alias(schema.seasons, "next_seasons")

/**
 * The episode after the saved one in the same content, for a row whose saved episode is finished (`null`
 * fields otherwise). Ordered like `readContentEpisodes` (season release date, then `episodeNo`), and joined to
 * `tracks` so an episode with nothing to play is skipped; the first track by the same original-first order
 * gives its duration.
 *
 * A lateral subquery: join it with `.leftJoinLateral(next, sql\`true\`)` to a query on `watch_histories` that
 * already joins the saved episode and its season, as the tables passed in (aliases work, so the caller keeps
 * `seasons` for another use). Every field is aliased: both tables have `id`, `kind`, and `title`, which would
 * collide in the subquery.
 *
 * @param savedEpisode - The saved episode's `episodes` table, or an alias of it
 * @param savedSeason - Its season's `seasons` table, or an alias of it
 *
 * @example
 * ```ts
 * const nextEpisode = nextEpisodeAfter(schema.episodes, schema.seasons)
 * ```
 */
export function nextEpisodeAfter(
  savedEpisode: Readonly<{ episodeNo: PgColumn }>,
  savedSeason: Readonly<{ id: PgColumn; releasedOn: PgColumn; createdAt: PgColumn }>
) {
  return db
    .select({
      id: sql<string>`${nextEpisodes.id}`.as("next_episode_id"),
      episodeNo: sql<number>`${nextEpisodes.episodeNo}`.as("next_episode_no"),
      kind: sql<Content.EpisodeKind>`${nextEpisodes.kind}`.as("next_episode_kind"),
      title: sql<string | null>`${nextEpisodes.title}`.as("next_episode_title"),
      seasonId: sql<string>`${nextSeasons.id}`.as("next_season_id"),
      seasonKind: sql<Content.SeasonKind>`${nextSeasons.kind}`.as("next_season_kind"),
      seasonNo: sql<number | null>`${nextSeasons.seasonNo}`.as("next_season_no"),
      seasonTitle: sql<string | null>`${nextSeasons.title}`.as("next_season_title"),
      duration: sql<number>`${schema.tracks.duration}`.as("next_duration_seconds")
    })
    .from(nextEpisodes)
    .innerJoin(nextSeasons, eq(nextEpisodes.seasonId, nextSeasons.id))
    .innerJoin(schema.tracks, eq(schema.tracks.episodeId, nextEpisodes.id))
    .where(
      and(
        isNotNull(schema.watchHistories.completedAt),
        eq(nextSeasons.contentId, schema.watchHistories.contentId),
        sql`(${nextSeasons.releasedOn}, ${nextSeasons.createdAt}, ${nextSeasons.id}, ${nextEpisodes.episodeNo})
          > (${savedSeason.releasedOn}, ${savedSeason.createdAt}, ${savedSeason.id}, ${savedEpisode.episodeNo})`
      )
    )
    .orderBy(
      asc(nextSeasons.releasedOn),
      asc(nextSeasons.createdAt),
      asc(nextSeasons.id),
      asc(nextEpisodes.episodeNo),
      asc(schema.tracks.isDubbed),
      asc(schema.tracks.language)
    )
    .limit(1)
    .as("next_episode")
}
