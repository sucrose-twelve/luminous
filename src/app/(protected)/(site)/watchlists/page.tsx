import type { Metadata } from "next"

import { LIBRARY_GRID_CLASS } from "@/components/library/poster-link"

import { readWatchlists } from "./actions/read"
import { WatchlistCard } from "./components/watchlist-card"
import { WatchlistEmpty } from "./components/watchlist-empty"
import { WatchlistPagination } from "./components/watchlist-pagination"
import { toWatchlistItem } from "./utils"
import { queryValidator } from "./validator.nuqs"

/**
 * The page blocks by design (plain SSR that reads the session), so it opts out of instant-navigation
 * validation.
 */
export const instant = false

export const metadata: Metadata = { title: "Watchlists" }

export default async function Watchlists({ searchParams }: NextSearchParams) {
  const query = queryValidator.parse(await searchParams)
  const result = await readWatchlists(query)
  const page = result.ok ? result.data : null
  const items = page?.data.map(toWatchlistItem) ?? []
  const isFiltered = query.kind !== null || query.status !== null || query.favorite

  if (!page || !items.length) {
    return <WatchlistEmpty isFiltered={isFiltered} />
  }

  return (
    <>
      <div className={LIBRARY_GRID_CLASS}>
        {items.map((item) => (
          <WatchlistCard key={item.contentId} item={item} />
        ))}
      </div>

      <div className='pt-8 sm:pt-16'>
        <WatchlistPagination
          currentPage={page.currentPage}
          lastPage={page.lastPage}
          prevPage={page.prevPage}
          nextPage={page.nextPage}
        />
      </div>
    </>
  )
}
