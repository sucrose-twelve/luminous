/**
 * The statuses the page derives from a history row: `completed` is the whole content, not one episode.
 */
export const HISTORY_STATUSES = [
  "watching",
  "completed",
  "on_hold"
] as const satisfies readonly Content.WatchStatus[]

export type HistoryStatus = (typeof HISTORY_STATUSES)[number]

/**
 * The status tabs' labels; the cards' chips use the longer `HISTORY_STATUS_CHIPS`.
 */
export const HISTORY_STATUS_LABELS: Record<HistoryStatus, string> = {
  watching: "Watching",
  completed: "Completed",
  on_hold: "On Hold"
}

export const HISTORY_STATUS_CHIPS: Record<HistoryStatus, string> = {
  watching: "Currently Watching",
  completed: "Completed",
  on_hold: "On Hold"
}

/**
 * Days without watching after which an unfinished content counts as on hold.
 */
export const ON_HOLD_AFTER_DAYS = 30

export const HISTORY_SORTS = ["recent", "oldest", "title"] as const

export type HistorySort = (typeof HISTORY_SORTS)[number]

export const HISTORY_SORT_LABELS: Record<HistorySort, string> = {
  recent: "Recently Watched",
  oldest: "Oldest Watched",
  title: "Title A–Z"
}

export const HISTORY_PAGE_SIZE = 24
