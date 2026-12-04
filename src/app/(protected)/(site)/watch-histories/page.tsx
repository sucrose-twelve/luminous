import type { Metadata } from "next"

import { LIBRARY_GRID_CLASS } from "@/components/library/poster-link"

import { readWatchHistories } from "./actions/read"
import { HistoryEmpty } from "./components/history-empty"
import { HistoryGridCard } from "./components/history-grid-card"
import { HistoryPagination } from "./components/history-pagination"
import { toHistoryItem } from "./utils"
import { queryValidator } from "./validator.nuqs"

/**
 * The page blocks by design (plain SSR that reads the session), so it opts out of instant-navigation
 * validation.
 */
export const instant = false

export const metadata: Metadata = { title: "Watch History" }

export default async function WatchHistories({ searchParams }: NextSearchParams) {
  const query = queryValidator.parse(await searchParams)
  const result = await readWatchHistories(query)
  const page = result.ok ? result.data : null

  /**
   * Read after the session (`withAuth` reads the cookie), so the clock is a request-time value.
   */
  const now = new Date()
  const items = page?.data.map((row) => toHistoryItem(row, now)) ?? []
  const isFiltered = query.kind !== null || query.status !== null

  if (!page || !items.length) {
    return <HistoryEmpty isFiltered={isFiltered} />
  }

  return (
    <>
      <div className={LIBRARY_GRID_CLASS}>
        {items.map((item) => (
          <HistoryGridCard key={item.id} item={item} />
        ))}
      </div>

      <div className='pt-8 sm:pt-16'>
        <HistoryPagination
          currentPage={page.currentPage}
          lastPage={page.lastPage}
          prevPage={page.prevPage}
          nextPage={page.nextPage}
        />
      </div>
    </>
  )
}
