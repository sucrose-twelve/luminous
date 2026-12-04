"use client"

import { useCallback } from "react"

import { KindTabs } from "@/components/library/kind-tabs"
import { SortSelect } from "@/components/library/sort-select"
import { StatusTabs } from "@/components/library/status-tabs"
import {
  HISTORY_SORT_LABELS,
  HISTORY_SORTS,
  HISTORY_STATUS_LABELS,
  HISTORY_STATUSES,
  type HistorySort,
  type HistoryStatus,
  type LibraryKind
} from "@/constants"

import { useHistoryQuery } from "../hooks/use-history-query"

/**
 * The card above the grid: kind tabs on the left; status and sort on the right. One row from `lg`, two rows
 * below it.
 */
export function HistoryToolbar() {
  const { query, update } = useHistoryQuery()

  const handleKindChange = useCallback(
    (kind: LibraryKind | null) => update({ kind }),
    [update]
  )
  const handleStatusChange = useCallback(
    (status: HistoryStatus | null) => update({ status }),
    [update]
  )
  const handleSortChange = useCallback((sort: HistorySort) => update({ sort }), [update])

  return (
    <div className='border-foreground/10 bg-foreground/2 flex flex-col gap-3 rounded-2xl border p-3 lg:flex-row lg:items-center lg:justify-between'>
      <KindTabs value={query.kind} onChange={handleKindChange} />

      <div className='flex flex-wrap items-center gap-2 sm:gap-3'>
        <StatusTabs
          statuses={HISTORY_STATUSES}
          labels={HISTORY_STATUS_LABELS}
          value={query.status}
          onChange={handleStatusChange}
        />
        <SortSelect
          sorts={HISTORY_SORTS}
          labels={HISTORY_SORT_LABELS}
          value={query.sort}
          onChange={handleSortChange}
        />
      </div>
    </div>
  )
}
