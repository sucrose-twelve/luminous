"use client"

import { FavouriteIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useCallback } from "react"

import { KindTabs } from "@/components/library/kind-tabs"
import { SortSelect } from "@/components/library/sort-select"
import { Toggle } from "@/components/ui/toggle"
import {
  WATCHLIST_SORT_LABELS,
  WATCHLIST_SORTS,
  type LibraryKind,
  type WatchlistSort,
  type WatchlistStatus
} from "@/constants"

import { useWatchlistQuery } from "../hooks/use-watchlist-query"
import { StatusSelect } from "./status-select"

/**
 * The card above the grid: kind tabs on the left; favorites, status, and sort on the right. One row from `lg`,
 * two rows below it.
 */
export function WatchlistToolbar() {
  const { query, update } = useWatchlistQuery()

  const handleKindChange = useCallback(
    (kind: LibraryKind | null) => update({ kind }),
    [update]
  )
  const handleStatusChange = useCallback(
    (status: WatchlistStatus | null) => update({ status }),
    [update]
  )
  const handleFavoriteChange = useCallback(
    (favorite: boolean) => update({ favorite: favorite || null }),
    [update]
  )
  const handleSortChange = useCallback(
    (sort: WatchlistSort) => update({ sort }),
    [update]
  )

  return (
    <div className='border-foreground/10 bg-foreground/2 flex flex-col gap-3 rounded-2xl border p-3 lg:flex-row lg:items-center lg:justify-between'>
      <KindTabs value={query.kind} onChange={handleKindChange} />

      <div className='flex flex-wrap items-center gap-2 sm:gap-3'>
        <Toggle
          size='lg'
          pressed={query.favorite}
          onPressedChange={handleFavoriteChange}
          className='bg-foreground/5 hover:bg-foreground/10 shrink-0 gap-2 rounded-lg px-3 text-xs font-bold text-zinc-400 aria-pressed:bg-rose-500/15 aria-pressed:text-rose-400 aria-pressed:hover:bg-rose-500/20'>
          <HugeiconsIcon
            className={query.favorite ? "fill-rose-400" : undefined}
            icon={FavouriteIcon}
            strokeWidth={2}
          />
          Favorites
        </Toggle>
        <div className='flex grow flex-wrap items-center gap-2 sm:grow-0 sm:gap-3'>
          <StatusSelect value={query.status} onChange={handleStatusChange} />
          <SortSelect
            sorts={WATCHLIST_SORTS}
            labels={WATCHLIST_SORT_LABELS}
            value={query.sort}
            onChange={handleSortChange}
          />
        </div>
      </div>
    </div>
  )
}
