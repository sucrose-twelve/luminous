import {
  createSearchParamsCache,
  parseAsInteger,
  parseAsStringLiteral
} from "nuqs/server"

import { HISTORY_SORTS, HISTORY_STATUSES, LIBRARY_KINDS } from "@/constants"

/**
 * Search param parsers, shared by the server cache below and the client controls (`useHistoryQuery`) so both
 * ends read the URL the same way.
 */
export const historyParsers = {
  page: parseAsInteger.withDefault(1),
  kind: parseAsStringLiteral(LIBRARY_KINDS),
  status: parseAsStringLiteral(HISTORY_STATUSES),
  sort: parseAsStringLiteral(HISTORY_SORTS).withDefault("recent")
}

export const queryValidator = createSearchParamsCache(historyParsers)

export type QueryValidator = Awaited<ReturnType<typeof queryValidator.parse>>
