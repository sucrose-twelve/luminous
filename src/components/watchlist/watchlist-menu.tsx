"use client"

import {
  Bookmark02Icon,
  Delete02Icon,
  FavouriteIcon,
  MoreHorizontalIcon
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useCallback } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import {
  WATCHLIST_MAX_RATING,
  WATCHLIST_STATUS_LABELS,
  WATCHLIST_STATUSES
} from "@/constants"
import { useWatchlistEntry, type WatchlistEntry } from "@/hooks"
import { cls } from "@/libs/utils"

import { StarRating } from "./star-rating"
import { StatusDot } from "./status-dot"

const NO_RATING = "0"

const RATINGS = Array.from({ length: WATCHLIST_MAX_RATING }, (_, index) =>
  String(WATCHLIST_MAX_RATING - index)
)

/**
 * Puts a content on the watchlist and edits its entry: status, rating (a submenu), favorite, and Remove.
 * Picking anything for a content not on the watchlist saves it, as Plan to Watch unless a status was picked.
 *
 * @param contentId - `contents.id`
 * @param title - The content title, for the icon trigger's label
 * @param entry - The entry the server rendered, `null` when the content isn't on the watchlist
 * @param variant - `button`: a labelled button showing the status (the season page); `icon`: a "more" icon
 * button (the watchlist cards)
 */
export function WatchlistMenu({
  contentId,
  title,
  entry,
  variant = "button",
  className
}: Readonly<{
  contentId: string
  title: string
  entry: WatchlistEntry
  variant?: "button" | "icon"
  className?: string
}>) {
  const watchlist = useWatchlistEntry(contentId, entry)
  const current = watchlist.entry
  const { save, remove } = watchlist

  const handleStatusChange = useCallback(
    (value: unknown) => {
      const status = WATCHLIST_STATUSES.find((option) => option === value)
      if (status && status !== current?.status) save({ status })
    },
    [current?.status, save]
  )

  const handleRatingChange = useCallback(
    (value: unknown) => {
      if (typeof value !== "string") return
      const rating = value === NO_RATING ? null : Number(value)
      if (rating !== (current?.rating ?? null)) save({ rating })
    },
    [current?.rating, save]
  )

  const handleFavoriteChange = useCallback(
    (isFavorite: boolean) => save({ isFavorite }),
    [save]
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          variant == "icon" ? (
            <Button
              variant='outline'
              size='icon-lg'
              aria-label={`Watchlist options for ${title}`}
              className={cls("rounded-lg", className)}
            />
          ) : (
            <Button
              variant={current ? "secondary" : "outline"}
              size='lg'
              className={cls("h-9 gap-2 rounded-lg px-4 font-bold", className)}
            />
          )
        }>
        {variant === "icon" ? (
          <HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={2} />
        ) : (
          <>
            {current ? (
              <StatusDot status={current.status} />
            ) : (
              <HugeiconsIcon className='size-5' icon={Bookmark02Icon} strokeWidth={2} />
            )}
            {current ? WATCHLIST_STATUS_LABELS[current.status] : "Add to Watchlist"}
          </>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={variant === "icon" ? "end" : "start"}
        sideOffset={8}
        className='bg-background/85 w-60 rounded-lg p-1 ring-white/10 backdrop-blur-xl'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Status</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={current?.status ?? null}
            onValueChange={handleStatusChange}>
            {WATCHLIST_STATUSES.map((status) => (
              <DropdownMenuRadioItem
                key={status}
                value={status}
                className='gap-2.5 px-2.5 py-2'>
                <StatusDot status={status} />
                {WATCHLIST_STATUS_LABELS[status]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className='bg-white/10' />

        <DropdownMenuSub>
          <DropdownMenuSubTrigger className='gap-2.5 px-2.5 py-2'>
            Rating
            <StarRating className='ml-auto' value={current?.rating ?? null} />
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className='bg-background/85 w-44 rounded-lg p-1 ring-white/10 backdrop-blur-xl'>
            <DropdownMenuRadioGroup
              value={String(current?.rating ?? NO_RATING)}
              onValueChange={handleRatingChange}>
              {RATINGS.map((rating) => (
                <DropdownMenuRadioItem
                  key={rating}
                  value={rating}
                  className='px-2.5 py-2'>
                  <StarRating value={Number(rating)} />
                </DropdownMenuRadioItem>
              ))}
              <DropdownMenuRadioItem value={NO_RATING} className='px-2.5 py-2'>
                No rating
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuCheckboxItem
          className='gap-2.5 px-2.5 py-2'
          checked={current?.isFavorite ?? false}
          onCheckedChange={handleFavoriteChange}>
          <HugeiconsIcon
            className={cls(current?.isFavorite && "fill-rose-500 text-rose-500")}
            icon={FavouriteIcon}
            strokeWidth={2}
          />
          Favorite
        </DropdownMenuCheckboxItem>

        {current ? (
          <>
            <DropdownMenuSeparator className='bg-white/10' />
            <DropdownMenuItem
              variant='destructive'
              className='gap-2.5 px-2.5 py-2'
              onClick={remove}>
              <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} />
              Remove from Watchlist
            </DropdownMenuItem>
          </>
        ) : null}

        {watchlist.error ? (
          <p role='alert' className='text-destructive px-2.5 py-2 text-xs'>
            {watchlist.error}
          </p>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
