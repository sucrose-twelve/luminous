import { episodeTag } from "@/libs/episode"
import { seasonName } from "@/libs/season"

import type { SeasonEpisode } from "./actions/read"

/**
 * Chip colors of the sidebar cards, by season kind.
 */
export const SEASON_KIND_CHIP_CLASSES: Record<Content.SeasonKind, string> = {
  season: "bg-primary text-primary-foreground",
  movie: "bg-blue-500 text-blue-50",
  special: "bg-orange-500 text-orange-50",
  spinoff: "bg-indigo-500 text-indigo-50"
}

/**
 * A season's full title: its own title when it has one, otherwise the content title and the season name.
 *
 * @example
 * ```ts
 * seasonTitle("Kanojo Okarishimasu", { kind: "season", seasonNo: 2, title: null })
 * // "Kanojo Okarishimasu Season 2"
 * ```
 */
export function seasonTitle(
  contentTitle: string,
  season: Readonly<{
    kind: Content.SeasonKind
    seasonNo: number | null
    title: string | null
  }>
) {
  return `${contentTitle} • ${season.title ?? seasonName(season)}`
}

/**
 * The hero's play button: the episode the account picks up from (unfinished, or the next after a finished one),
 * otherwise the season's first episode that has a track. Opens in the player's own tab like every link to
 * `/watch`.
 *
 * @param episodes - `readSeasonEpisodes`, in `episodeNo` order
 * @param resumeEpisodeId - `readResumeEpisodeId`, `null` when there is nothing to pick up or signed out
 * @param isMovie - The season is a movie: the label leaves out the episode tag
 * @returns `{ href, label }`, or `null` when no episode can play yet
 *
 * @example
 * ```ts
 * playTargetOf(episodes, "…", false) // { href: "/watch?vid=…", label: "Continue EP 06" }
 * playTargetOf(episodes, null, false) // { href: "/watch?vid=…", label: "Watch EP 01" }
 * ```
 */
export function playTargetOf(
  episodes: readonly SeasonEpisode[],
  resumeEpisodeId: string | null,
  isMovie: boolean
) {
  const playable = episodes.filter((episode) => episode.audios.length > 0)
  const resume = playable.find((episode) => episode.id === resumeEpisodeId)
  const episode = resume ?? playable.at(0)
  if (!episode) return null

  const verb = resume ? "Continue" : "Watch"
  return {
    href: `/watch?vid=${episode.id}`,
    label: isMovie ? verb : `${verb} ${episodeTag(episode, " ")}`
  }
}

export type PlayTarget = NonNullable<ReturnType<typeof playTargetOf>>
