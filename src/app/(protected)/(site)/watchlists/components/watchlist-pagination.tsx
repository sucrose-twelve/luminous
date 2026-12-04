"use client"

import { useCallback } from "react"

import { Pager } from "@/components/pager"

import { useWatchlistQuery } from "../hooks/use-watchlist-query"

/**
 * The shared `Pager` wired to the watchlists page's URL state.
 */
export function WatchlistPagination(
  props: Readonly<{
    currentPage: number
    lastPage: number
    prevPage: number | null
    nextPage: number | null
  }>
) {
  const { isPending, update } = useWatchlistQuery()

  const handleChange = useCallback((page: number) => update({ page }), [update])

  return <Pager {...props} isPending={isPending} onChange={handleChange} />
}
