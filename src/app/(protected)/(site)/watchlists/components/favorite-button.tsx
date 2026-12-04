"use client"

import { FavouriteIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useCallback } from "react"

import { Button } from "@/components/ui/button"
import { useWatchlistEntry, type WatchlistEntry } from "@/hooks"
import { cls } from "@/libs/utils"

/**
 * The heart on a card's poster: marks the content a favorite, or unmarks it. The heart fills at once and the
 * page refreshes behind it.
 */
export function FavoriteButton({
  contentId,
  title,
  entry,
  className
}: Readonly<{
  contentId: string
  title: string
  entry: WatchlistEntry
  className?: string
}>) {
  const { entry: current, save } = useWatchlistEntry(contentId, entry)
  const isFavorite = current?.isFavorite ?? false

  const handleClick = useCallback(
    () => save({ isFavorite: !isFavorite }),
    [isFavorite, save]
  )

  return (
    <Button
      variant='ghost'
      size='icon'
      aria-label={
        isFavorite ? `Unmark ${title} as favorite` : `Mark ${title} as favorite`
      }
      aria-pressed={isFavorite}
      className={cls(
        "size-8 rounded-lg bg-black/60 backdrop-blur-sm hover:bg-black/80",
        isFavorite ? "text-rose-500" : "text-zinc-200",
        className
      )}
      onClick={handleClick}>
      <HugeiconsIcon
        className={cls("size-4.5", isFavorite && "fill-rose-500")}
        icon={FavouriteIcon}
        strokeWidth={2}
      />
    </Button>
  )
}
