import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { ContinueLink } from "@/components/library/continue-link"
import { PosterLink } from "@/components/library/poster-link"
import { Link } from "@/components/link"
import { SeasonStatus } from "@/components/season/status"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { StarRating } from "@/components/watchlist/star-rating"
import { StatusDot } from "@/components/watchlist/status-dot"
import { WatchlistMenu } from "@/components/watchlist/watchlist-menu"
import { WATCHLIST_STATUS_LABELS } from "@/constants"
import { cls } from "@/libs/utils"

import type { WatchlistItem } from "../utils"
import { FavoriteButton } from "./favorite-button"

/**
 * One title in the grid: the season poster with the watchlist status, season status, audios, and the favorite
 * heart; titles; where the account left off with the rating; then Continue (or the season page when there is
 * nothing to resume) and the watchlist menu.
 */
export function WatchlistCard({ item }: Readonly<{ item: WatchlistItem }>) {
  return (
    <article className='border-foreground/10 bg-foreground/2 flex flex-col overflow-hidden rounded-2xl border'>
      <div className='relative'>
        <PosterLink seasonId={item.seasonId} alt={item.title}>
          <div className='pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-center gap-1 p-2 pr-12'>
            <Badge className='gap-1.5 bg-black/70 text-zinc-100'>
              <StatusDot status={item.status} />
              {WATCHLIST_STATUS_LABELS[item.status]}
            </Badge>
            <SeasonStatus value={item.seasonStatus} />
          </div>
          {item.audiosLabel ? (
            <div className='from-background absolute inset-x-0 bottom-0 bg-linear-to-t to-transparent px-2 pt-10 pb-2'>
              <Badge className='bg-foreground text-background uppercase'>
                {item.audiosLabel}
              </Badge>
            </div>
          ) : null}
        </PosterLink>
        <FavoriteButton
          className='absolute top-2 right-2'
          contentId={item.contentId}
          title={item.title}
          entry={item.entry}
        />
      </div>

      <div className='flex grow flex-col gap-2 p-3'>
        <div className='min-w-0'>
          <Link
            className='line-clamp-1 text-sm font-bold underline-offset-4 hover:underline'
            href={`/content/${item.seasonId}`}
            prefetch={false}>
            {item.title}
          </Link>
          <p className='line-clamp-1 text-xs text-zinc-400'>
            {item.altTitle ? `${item.seasonLabel} • ${item.altTitle}` : item.seasonLabel}
          </p>
        </div>

        <div className='mt-auto flex flex-col gap-1.5'>
          <div className='flex items-center justify-between gap-2'>
            <span className='line-clamp-1 font-mono text-[11px] text-zinc-400'>
              {item.progressLabel}
            </span>
            <StarRating value={item.entry.rating} />
          </div>
          <Progress aria-label='Watch progress' value={item.percent} />
        </div>
      </div>

      <div className='border-foreground/10 mx-3 flex gap-2 border-t py-3'>
        {item.continueHref ? (
          <ContinueLink className='grow' href={item.continueHref} />
        ) : (
          <Link
            className={cls(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "grow rounded-lg px-4 font-bold"
            )}
            href={`/content/${item.seasonId}`}
            prefetch={false}>
            Episodes
            <HugeiconsIcon className='size-4.5' icon={ArrowRight01Icon} strokeWidth={2} />
          </Link>
        )}
        <WatchlistMenu
          contentId={item.contentId}
          title={item.title}
          entry={item.entry}
          variant='icon'
        />
      </div>
    </article>
  )
}
