"use client"

import { useCallback, useMemo, useOptimistic, useState, useTransition } from "react"

import { deleteWatchlist } from "@/actions/watchlists/delete"
import { saveWatchlist } from "@/actions/watchlists/update"
import { DEFAULT_WATCHLIST_STATUS } from "@/constants"
import type { Watchlist } from "@/drizzle/types"

/**
 * A content's entry on the account's watchlist, `null` when it isn't on it.
 */
export type WatchlistEntry = Pick<Watchlist, "status" | "rating" | "isFavorite"> | null

export type WatchlistChanges = Partial<NonNullable<WatchlistEntry>>

/**
 * A content's place on the signed-in account's watchlist, with actions to change it. Changes show at once
 * (`useOptimistic`); the actions `refresh()` the page, whose new `entry` then takes over. A failed change rolls
 * back and leaves a message in `error`.
 *
 * @param contentId - `contents.id`
 * @param entry - The entry the server rendered, `null` when the content isn't on the watchlist
 */
export function useWatchlistEntry(contentId: string, entry: WatchlistEntry) {
  const [isPending, startTransition] = useTransition()
  const [optimisticEntry, setOptimisticEntry] = useOptimistic(entry)
  const [error, setError] = useState<string | null>(null)

  const save = useCallback(
    (changes: WatchlistChanges) => {
      setError(null)
      startTransition(async () => {
        setOptimisticEntry((current) => ({
          status: current?.status ?? DEFAULT_WATCHLIST_STATUS,
          rating: current?.rating ?? null,
          isFavorite: current?.isFavorite ?? false,
          ...changes
        }))
        const result = await saveWatchlist({ contentId, ...changes })
        if (!result.ok) {
          setError(result.errors.contentId?.[0] ?? "Couldn't save this title. Try again.")
        }
      })
    },
    [contentId, setOptimisticEntry]
  )

  const remove = useCallback(() => {
    setError(null)
    startTransition(async () => {
      setOptimisticEntry(null)
      const result = await deleteWatchlist({ contentId })
      if (!result.ok) {
        setError(result.errors.contentId?.[0] ?? "Couldn't remove this title. Try again.")
      }
    })
  }, [contentId, setOptimisticEntry])

  return useMemo(
    () => ({ entry: optimisticEntry, isPending, error, save, remove }),
    [optimisticEntry, isPending, error, save, remove]
  )
}
