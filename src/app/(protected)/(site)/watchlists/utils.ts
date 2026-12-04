import type { WatchlistStatus } from "@/constants"
import type { WatchlistEntry } from "@/hooks"
import { episodeTag } from "@/libs/episode"
import { audioCountsLabel } from "@/libs/language"
import { seasonName } from "@/libs/season"

import type { WatchlistRow } from "./actions/read"

/**
 * One watchlist card, ready to render: the season it shows, the entry, and where the account left off.
 */
export type WatchlistItem = {
  contentId: string
  title: string
  altTitle: string | null
  seasonId: string
  seasonLabel: string
  seasonStatus: Content.SeasonStatus
  status: WatchlistStatus
  entry: NonNullable<WatchlistEntry>
  audiosLabel: string
  progressLabel: string
  percent: number
  continueHref: string | null
}

/**
 * Maps a watchlist row to its card. The account's last episode of the content gives the progress and the
 * Continue link while it's unfinished; once it's finished, the next episode takes its place from `0`
 * (`Up next`). A finished content (no next episode) or an unwatched one sends the card to its season page.
 *
 * @param row - One row of `readWatchlists`
 */
export function toWatchlistItem(row: WatchlistRow): WatchlistItem {
  const { watchlist, content, season } = row
  const altTitle = content.altTitles.JP ?? content.altTitles.EN ?? null
  const isMovie = content.kind === "movie" || season.kind === "movie"
  const isFinished = row.historyCompletedAt !== null
  const isNext = isFinished && row.nextEpisodeId !== null

  const episode = isNext
    ? { no: row.nextEpisodeNo, kind: row.nextEpisodeKind, title: row.nextEpisodeTitle }
    : {
        no: row.historyEpisodeNo,
        kind: row.historyEpisodeKind,
        title: row.historyEpisodeTitle
      }
  const episodeLabel =
    episode.no !== null && episode.kind !== null
      ? isMovie
        ? "Movie"
        : episodeTag(
            { episodeNo: episode.no, kind: episode.kind, title: episode.title },
            " "
          )
      : null

  const position = isNext ? 0 : isFinished ? row.historyDuration : row.historyPosition
  const percent =
    position !== null && row.historyDuration
      ? Math.min(100, Math.round((position / row.historyDuration) * 100))
      : 0
  const progressNote = isNext ? "Up next" : isFinished ? "Finished" : `${percent}%`
  const continueId = isNext ? row.nextEpisodeId : isFinished ? null : row.historyEpisodeId

  return {
    contentId: content.id,
    title: content.title,
    altTitle: altTitle && altTitle !== content.title ? altTitle : null,
    seasonId: season.id,
    seasonLabel: seasonName(season),
    seasonStatus: season.status,
    status: watchlist.status,
    entry: {
      status: watchlist.status,
      rating: watchlist.rating,
      isFavorite: watchlist.isFavorite
    },
    audiosLabel: audioCountsLabel(row.audios),
    progressLabel: episodeLabel ? `${episodeLabel} • ${progressNote}` : "Not started",
    percent,
    continueHref: continueId !== null ? `/watch?vid=${continueId}` : null
  }
}
