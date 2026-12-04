"use server"

import { and, eq } from "drizzle-orm"
import { refresh } from "next/cache"
import { z } from "zod"

import { withAuth } from "@/actions/auth"
import { db, schema } from "@/drizzle"

import { deleteValidator } from "./validator.zod"

/**
 * Removes a content from the signed-in account's watchlist, with its rating and favorite mark. The watch
 * history is left alone.
 *
 * Only the account's own row can match, so a guessed ID removes nothing. Nothing that reads `watchlists` is
 * cached; `refresh()` re-renders the page without the entry.
 *
 * @param input - `{ contentId }`, validated with `deleteValidator`
 * @returns `{ ok: true }`, or `{ ok: false, errors }` for invalid input or a content not on the watchlist
 */
export const deleteWatchlist = withAuth(async (account, input: unknown) => {
  const parsed = deleteValidator.safeParse(input)
  if (!parsed.success) {
    return { ok: false as const, errors: z.flattenError(parsed.error).fieldErrors }
  }

  const [row] = await db
    .delete(schema.watchlists)
    .where(
      and(
        eq(schema.watchlists.contentId, parsed.data.contentId),
        eq(schema.watchlists.accountId, account.id)
      )
    )
    .returning({ id: schema.watchlists.id })

  if (!row) {
    return {
      ok: false as const,
      errors: { contentId: ["This title is no longer on your watchlist"] }
    }
  }

  refresh()
  return { ok: true as const }
})
