"use client"

import { FilterHorizontalIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useCallback } from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"

/**
 * The look of the toolbar selects on the account's lists, shared with other selects there (the watchlist
 * status).
 */
export const LIBRARY_SELECT_TRIGGER_CLASS =
  "bg-foreground/5 dark:bg-foreground/5 dark:hover:bg-foreground/10 w-full min-w-52 gap-2 rounded-lg border-0 text-xs font-bold data-[size=default]:h-9 sm:w-auto"

export const LIBRARY_SELECT_CONTENT_CLASS =
  "bg-background/80 rounded-sm shadow-lg ring-0 shadow-black/50 backdrop-blur-lg"

/**
 * The sort menu of the account's lists (watch history, watchlists).
 *
 * @param sorts - Every sort, in menu order
 * @param labels - Each sort's label
 * @param value - The current sort
 * @param onChange - Called with a different sort only
 */
export function SortSelect<T extends string>({
  sorts,
  labels,
  value,
  onChange
}: Readonly<{
  sorts: readonly T[]
  labels: Record<T, string>
  value: T
  onChange: (sort: T) => void
}>) {
  const handleChange = useCallback(
    (next: string | null) => {
      const sort = sorts.find((option) => option === next)
      if (sort && sort !== value) onChange(sort)
    },
    [onChange, sorts, value]
  )

  return (
    <Select items={labels} value={value} onValueChange={handleChange}>
      <SelectTrigger aria-label='Sort by' className={LIBRARY_SELECT_TRIGGER_CLASS}>
        <HugeiconsIcon
          className='text-zinc-400'
          icon={FilterHorizontalIcon}
          strokeWidth={1.8}
        />
        <span className='font-normal text-zinc-400'>Sort:</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        className={LIBRARY_SELECT_CONTENT_CLASS}>
        {sorts.map((sort) => (
          <SelectItem className='rounded-sm' key={sort} value={sort}>
            {labels[sort]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
