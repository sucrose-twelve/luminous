import { z } from "zod"

import { LIBRARY_KINDS, WATCHLIST_SORTS, WATCHLIST_STATUSES } from "@/constants"

export const watchlistValidator = z.object({
  page: z.int().min(1).default(1),
  kind: z.enum(LIBRARY_KINDS).nullish(),
  status: z.enum(WATCHLIST_STATUSES).nullish(),
  favorite: z.boolean().default(false),
  sort: z.enum(WATCHLIST_SORTS).default("added")
})

export type WatchlistValidator = z.infer<typeof watchlistValidator>
