import { WATCHLIST_MAX_RATING } from "@/constants"
import { cls } from "@/libs/utils"

const STARS = Array.from({ length: WATCHLIST_MAX_RATING }, (_, index) => index + 1)

/**
 * A rating as a row of stars, filled up to `value`. Inline SVG: the Hugeicons star is stroke-only, and a
 * rating reads at a glance only with filled stars.
 *
 * @param value - Whole stars, `1 … WATCHLIST_MAX_RATING`, or `null` when unrated (every star empty)
 */
export function StarRating({
  value,
  className
}: Readonly<{ value: number | null; className?: string }>) {
  return (
    <span
      role='img'
      aria-label={value ? `Rated ${value} of ${WATCHLIST_MAX_RATING}` : "Not rated"}
      className={cls("flex items-center gap-px", className)}>
      {STARS.map((star) => (
        <StarIcon key={star} isFilled={value !== null && star <= value} />
      ))}
    </span>
  )
}

export function StarIcon({
  isFilled,
  className
}: Readonly<{ isFilled: boolean; className?: string }>) {
  return (
    <svg
      aria-hidden
      viewBox='0 0 24 24'
      className={cls(
        "size-3 shrink-0",
        isFilled ? "fill-amber-400 stroke-amber-400" : "fill-none stroke-zinc-600",
        className
      )}
      strokeWidth={2}
      strokeLinejoin='round'>
      <path d='m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z' />
    </svg>
  )
}
