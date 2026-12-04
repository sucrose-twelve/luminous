import { readHasWatchlist } from "./actions/read"
import { WatchlistToolbar } from "./components/watchlist-toolbar"

/**
 * Holds the toolbar so it stays mounted while the filters change: only the page re-renders when the search
 * params change, not its layout, so the controls keep their state and their animations run through. The
 * toolbar is left out while the watchlist is empty; `refresh()` after a change re-renders the layout too.
 */
export const instant = false

export default async function WatchlistsLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const hasWatchlist = await readHasWatchlist()

  return (
    <section className='max-w-8xl mx-auto w-full px-4 py-8'>
      <h1 className='sr-only'>Watchlists</h1>

      {hasWatchlist ? <WatchlistToolbar /> : null}

      {children}
    </section>
  )
}
