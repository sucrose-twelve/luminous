import {
  createSearchParamsCache,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringLiteral
} from "nuqs/server"

import { LIBRARY_KINDS, WATCHLIST_SORTS, WATCHLIST_STATUSES } from "@/constants"

/**
 * Search param parsers, shared by the server cache below and the client controls (`useWatchlistQuery`) so
 * both ends read the URL the same way.
 */
export const watchlistParsers = {
  page: parseAsInteger.withDefault(1),
  kind: parseAsStringLiteral(LIBRARY_KINDS),
  status: parseAsStringLiteral(WATCHLIST_STATUSES),
  favorite: parseAsBoolean.withDefault(false),
  sort: parseAsStringLiteral(WATCHLIST_SORTS).withDefault("added")
}

export const queryValidator = createSearchParamsCache(watchlistParsers)

export type QueryValidator = Awaited<ReturnType<typeof queryValidator.parse>>
