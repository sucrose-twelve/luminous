"use client"

import { useCallback, useMemo } from "react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const ALL = "all"

const SEGMENT_CLASS =
  "h-7 rounded-md bg-transparent px-3 text-xs font-bold text-zinc-400 hover:bg-transparent hover:text-foreground aria-pressed:bg-primary/15 aria-pressed:text-primary aria-pressed:hover:bg-primary/15 aria-pressed:hover:text-primary"

/**
 * The segmented status filter of the account's lists (watch history, watchlists): `All`, then one segment
 * per status. Pressing the selected segment again changes nothing (Base UI would empty the group).
 *
 * @param statuses - Every status, in segment order
 * @param labels - Each status's label
 * @param value - The selected status, `null` for `All`
 * @param onChange - Called with a different status only
 */
export function StatusTabs<T extends string>({
  statuses,
  labels,
  value,
  onChange
}: Readonly<{
  statuses: readonly T[]
  labels: Record<T, string>
  value: T | null
  onChange: (status: T | null) => void
}>) {
  const values = useMemo(() => [value ?? ALL], [value])

  const handleChange = useCallback(
    (next: string[]) => {
      const [key] = next
      if (!key) return
      const status = statuses.find((option) => option === key) ?? null
      if (status !== value) onChange(status)
    },
    [onChange, statuses, value]
  )

  return (
    <ToggleGroup
      aria-label='Status'
      className='bg-foreground/5 flex-wrap gap-0.5 rounded-lg p-1'
      value={values}
      onValueChange={handleChange}>
      <ToggleGroupItem className={SEGMENT_CLASS} value={ALL}>
        All
      </ToggleGroupItem>
      {statuses.map((status) => (
        <ToggleGroupItem key={status} className={SEGMENT_CLASS} value={status}>
          {labels[status]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
