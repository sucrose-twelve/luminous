"use client"

import { useQueryStates, type Nullable, type Values } from "nuqs"
import { useCallback, useMemo, useTransition } from "react"

import { useLoader } from "@/hooks"

import { watchlistParsers } from "../validator.nuqs"

export type WatchlistQuery = Values<typeof watchlistParsers>

export type WatchlistPatch = Partial<Nullable<WatchlistQuery>>

/**
 * The watchlists page's URL state, shared by every control (kind, status, favorites, sort, pager).
 *
 * `update` re-renders the page on the server (`shallow: false`) inside a transition and shows the top loader
 * bar. A filter or sort change goes back to page 1, so a narrower filter never lands past the last page; a
 * page change scrolls to the top.
 */
export function useWatchlistQuery() {
  const loader = useLoader()
  const [isPending, startTransition] = useTransition()
  const [query, setQuery] = useQueryStates(watchlistParsers, {
    shallow: false,
    startTransition
  })

  const update = useCallback(
    (patch: WatchlistPatch) => {
      loader.on()
      return setQuery("page" in patch ? patch : { page: null, ...patch }, {
        scroll: "page" in patch
      })
    },
    [loader, setQuery]
  )

  return useMemo(() => ({ query, isPending, update }), [query, isPending, update])
}
