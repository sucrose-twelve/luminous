import { Link } from "@/components/link"

/**
 * What the page shows without rows: an empty watchlist points to Browse, a filter that matches nothing offers
 * to clear the filters.
 */
export function WatchlistEmpty({ isFiltered }: Readonly<{ isFiltered: boolean }>) {
  return (
    <div className='flex flex-col items-center gap-y-3 py-32 text-center'>
      <p className='text-lg font-bold'>
        {isFiltered
          ? "Nothing on your watchlist matches these filters"
          : "Your watchlist is empty"}
      </p>
      {isFiltered ? null : (
        <p className='text-sm text-zinc-400'>
          Add titles from their page with the Add to Watchlist button.
        </p>
      )}
      <Link
        className='text-primary text-sm font-bold underline-offset-4 hover:underline'
        href={isFiltered ? "/watchlists" : "/browse"}>
        {isFiltered ? "Clear filters" : "Browse contents"}
      </Link>
    </div>
  )
}
