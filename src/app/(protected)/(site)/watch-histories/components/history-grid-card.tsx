import { ContinueLink } from "@/components/library/continue-link"
import { PosterLink } from "@/components/library/poster-link"
import { Link } from "@/components/link"
import { Badge } from "@/components/ui/badge"
import { HISTORY_STATUS_CHIPS } from "@/constants"

import type { HistoryItem } from "../utils"
import { HistoryProgress } from "./history-progress"
import { RemoveButton } from "./remove-button"

/**
 * One title in the grid: the season poster with status and last-watched time, titles, the shown episode with
 * its progress, and the actions. A completed title has no Continue button, only Remove.
 */
export function HistoryGridCard({ item }: Readonly<{ item: HistoryItem }>) {
  return (
    <article className='border-foreground/10 bg-foreground/2 flex flex-col overflow-hidden rounded-2xl border'>
      <PosterLink seasonId={item.seasonId} alt={item.title}>
        <div className='from-background absolute inset-x-0 bottom-0 flex flex-col items-start gap-1 bg-linear-to-t to-transparent px-3 pt-12 pb-2'>
          <Badge>{HISTORY_STATUS_CHIPS[item.status]}</Badge>
          <p className='font-mono text-[11px] text-zinc-300'>Watched {item.watchedAgo}</p>
        </div>
      </PosterLink>

      <div className='flex grow flex-col gap-3 p-3'>
        <div className='min-w-0'>
          <Link
            className='line-clamp-1 text-sm font-bold underline-offset-4 hover:underline'
            href={`/content/${item.seasonId}`}
            prefetch={false}>
            {item.title}
          </Link>
          {item.altTitle ? (
            <p className='line-clamp-1 text-xs text-zinc-400'>{item.altTitle}</p>
          ) : null}
        </div>

        <div className='mt-auto flex flex-col gap-1.5'>
          <span
            className='text-primary line-clamp-1 text-xs font-bold'
            title={item.episodeLabel}>
            {item.episodeLabel}
          </span>
          {item.episodeTitle ? (
            <p className='line-clamp-1 text-xs text-zinc-400' title={item.episodeTitle}>
              &quot;{item.episodeTitle}&quot;
            </p>
          ) : null}
          <span className='font-mono text-[11px] text-zinc-400'>{item.time}</span>
          <HistoryProgress className='pt-0.5' item={item} />
        </div>
      </div>

      <div className='border-foreground/10 mx-3 flex justify-end gap-2 border-t py-3'>
        {item.continueHref ? (
          <ContinueLink className='grow' href={item.continueHref} />
        ) : null}
        <RemoveButton id={item.id} title={item.title} />
      </div>
    </article>
  )
}
