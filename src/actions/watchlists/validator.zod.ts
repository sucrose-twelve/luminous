import { z } from "zod"

import { WATCHLIST_MAX_RATING, WATCHLIST_STATUSES } from "@/constants"

/**
 * Saves a content to the watchlist, or changes it. Fields left out keep their value (or the column default on
 * a new row); `rating: null` clears the rating.
 */
export const saveValidator = z
  .object({
    contentId: z.uuid(),
    status: z.enum(WATCHLIST_STATUSES).optional(),
    rating: z.int().min(1).max(WATCHLIST_MAX_RATING).nullable().optional(),
    isFavorite: z.boolean().optional()
  })
  .refine(
    ({ status, rating, isFavorite }) =>
      status !== undefined || rating !== undefined || isFavorite !== undefined,
    { message: "Nothing to save" }
  )

export type SaveValidator = z.infer<typeof saveValidator>

export const deleteValidator = z.object({ contentId: z.uuid() })

export type DeleteValidator = z.infer<typeof deleteValidator>
