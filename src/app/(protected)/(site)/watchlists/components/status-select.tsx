"use client"

import { Bookmark02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useCallback } from "react"

import {
  LIBRARY_SELECT_CONTENT_CLASS,
  LIBRARY_SELECT_TRIGGER_CLASS
} from "@/components/library/sort-select"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import { StatusDot } from "@/components/watchlist/status-dot"
import {
  WATCHLIST_STATUS_LABELS,
  WATCHLIST_STATUSES,
  type WatchlistStatus
} from "@/constants"

const ALL = "all"

/**
 * Labels for `SelectValue`, which shows the raw value without them.
 */
const STATUS_ITEMS = { [ALL]: "All", ...WATCHLIST_STATUS_LABELS }

/**
 * The status filter, a select like the sort beside it: `All`, then one item per `WATCHLIST_STATUSES` with its
 * colored dot (centred by hand: the item's text wrapper is a flex row without `items-center`).
 *
 * @param value - The selected status, `null` for `All`
 * @param onChange - Called with a different status only
 */
export function StatusSelect({
  value,
  onChange
}: Readonly<{
  value: WatchlistStatus | null
  onChange: (status: WatchlistStatus | null) => void
}>) {
  const handleChange = useCallback(
    (next: string | null) => {
      if (next === null) return
      const status = WATCHLIST_STATUSES.find((option) => option === next) ?? null
      if (status !== value) onChange(status)
    },
    [onChange, value]
  )

  return (
    <Select items={STATUS_ITEMS} value={value ?? ALL} onValueChange={handleChange}>
      <SelectTrigger aria-label='Status' className={LIBRARY_SELECT_TRIGGER_CLASS}>
        {value ? (
          <StatusDot status={value} />
        ) : (
          <HugeiconsIcon
            className='text-zinc-400'
            icon={Bookmark02Icon}
            strokeWidth={1.8}
          />
        )}
        <span className='font-normal text-zinc-400'>Status:</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        className={LIBRARY_SELECT_CONTENT_CLASS}>
        <SelectItem className='rounded-sm' value={ALL}>
          All
        </SelectItem>
        {WATCHLIST_STATUSES.map((status) => (
          <SelectItem className='rounded-sm' key={status} value={status}>
            <StatusDot className='self-center' status={status} />
            {WATCHLIST_STATUS_LABELS[status]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
