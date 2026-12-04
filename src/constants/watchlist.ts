/**
 * Where a content stands on the account's watchlist (`watchlists.status`), in the order the menu lists them.
 */
export const WATCHLIST_STATUSES = [
  "plan_to_watch",
  "watching",
  "completed",
  "on_hold",
  "dropped"
] as const satisfies readonly Content.WatchStatus[]

export type WatchlistStatus = (typeof WATCHLIST_STATUSES)[number]

export const WATCHLIST_STATUS_LABELS: Record<WatchlistStatus, string> = {
  plan_to_watch: "Plan to Watch",
  watching: "Watching",
  completed: "Completed",
  on_hold: "On Hold",
  dropped: "Dropped"
}

/**
 * The status a content gets when it is first saved without one, e.g. by rating it or marking it a favorite.
 */
export const DEFAULT_WATCHLIST_STATUS: WatchlistStatus = "plan_to_watch"

/**
 * Ratings are whole stars, `1 … WATCHLIST_MAX_RATING` (`watchlists_rating_check`); `null` is unrated.
 */
export const WATCHLIST_MAX_RATING = 5

export const WATCHLIST_SORTS = ["added", "rating", "title"] as const

export type WatchlistSort = (typeof WATCHLIST_SORTS)[number]

export const WATCHLIST_SORT_LABELS: Record<WatchlistSort, string> = {
  added: "Recently Added",
  rating: "Highest Rated",
  title: "Title A–Z"
}

export const WATCHLIST_PAGE_SIZE = 24
