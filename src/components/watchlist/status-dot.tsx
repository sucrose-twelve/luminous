import type { WatchlistStatus } from "@/constants"
import { cls } from "@/libs/utils"

/**
 * One color per status, told apart by lightness as well as hue.
 */
const STATUS_DOT_CLASSES: Record<WatchlistStatus, string> = {
  plan_to_watch: "bg-zinc-400",
  watching: "bg-sky-400",
  completed: "bg-emerald-400",
  on_hold: "bg-amber-300",
  dropped: "bg-rose-500"
}

/**
 * The colored dot that marks a watchlist status, next to its label.
 */
export function StatusDot({
  status,
  className
}: Readonly<{ status: WatchlistStatus; className?: string }>) {
  return (
    <span
      aria-hidden
      className={cls(
        "size-2 shrink-0 rounded-full",
        STATUS_DOT_CLASSES[status],
        className
      )}
    />
  )
}
