import Image from "next/image"

import { ContinueLink } from "@/components/library/continue-link"
import { Badge } from "@/components/ui/badge"
import { WatchlistMenu } from "@/components/watchlist/watchlist-menu"
import { KIND_FULL_LABELS, SOURCE_LABELS, STATUS_LABELS } from "@/constants"
import { genreText } from "@/libs/genre"
import { airedLabel } from "@/libs/season"

import type { readWatchlistEntry, SeasonDetail } from "../actions/read"
import { seasonTitle, type PlayTarget } from "../utils"

/**
 * The top of the page: the season's poster (the page's only preloaded image), genre chips, full title, the
 * Japanese title, a row of facts, then the actions: the play button (Continue or Watch, in a new tab) and,
 * when signed in, the watchlist menu.
 *
 * @param play - `playTargetOf`: the episode to play, or `null` when none has a track yet
 * @param watchlist - `readWatchlistEntry`: the content's watchlist entry, or `null` when signed out
 */
export function SeasonHero({
  season,
  content,
  play,
  watchlist
}: Readonly<
  Pick<SeasonDetail, "season" | "content"> & {
    play: PlayTarget | null
    watchlist: Awaited<ReturnType<typeof readWatchlistEntry>>
  }
>) {
  const title = seasonTitle(content.title, season)
  const facts = [
    { label: "Kind", value: KIND_FULL_LABELS[content.kind] },
    ...(content.source
      ? [{ label: "Source", value: SOURCE_LABELS[content.source] }]
      : []),
    { label: "Aired", value: airedLabel(season.releasedOn) },
    { label: "Status", value: STATUS_LABELS[season.status] }
  ]

  return (
    <header className='flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-9'>
      <div className='relative aspect-5/7 w-40 shrink-0 overflow-hidden rounded-sm bg-zinc-900 sm:w-44 lg:w-50'>
        <Image
          className='bg-zinc-900 object-cover object-center'
          src={`/api/art/poster/${season.id}`}
          alt={title}
          sizes='(max-width: 640px) 128px, (max-width: 1024px) 160px, 200px'
          quality={100}
          preload
          fill
        />
      </div>

      <div className='flex min-w-0 flex-col gap-y-3 pb-1'>
        {content.genres.length ? (
          <div className='flex flex-wrap gap-2'>
            {content.genres.map((genre) => (
              <Badge key={genre}>{genreText(genre)}</Badge>
            ))}
          </div>
        ) : null}

        <h1 className='max-w-5xl text-3xl font-bold sm:text-4xl'>{title}</h1>
        {content.altTitles.JP ? (
          <p className='text-zinc-300' lang='ja'>
            {content.altTitles.JP}
          </p>
        ) : null}

        <dl className='flex flex-wrap gap-x-6 gap-y-1 pt-3 text-xs'>
          {facts.map((fact) => (
            <div key={fact.label} className='flex gap-x-1.5'>
              <dt className='text-zinc-500'>{fact.label}:</dt>
              <dd className='text-zinc-200'>{fact.value}</dd>
            </div>
          ))}
        </dl>

        {play || watchlist ? (
          <div className='flex flex-wrap gap-2.5 pt-3'>
            {play ? (
              <ContinueLink className='h-9 px-4' href={play.href} label={play.label} />
            ) : null}
            {watchlist ? (
              <WatchlistMenu
                contentId={content.id}
                title={content.title}
                entry={watchlist.entry}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  )
}
