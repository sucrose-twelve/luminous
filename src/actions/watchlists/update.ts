"use server"

import { eq } from "drizzle-orm"
import { pick } from "es-toolkit"
import { refresh } from "next/cache"
import { z } from "zod"

import { withAuth } from "@/actions/auth"
import { db, schema } from "@/drizzle"
import { watchlistColumns } from "@/drizzle/table-columns"

import { saveValidator } from "./validator.zod"

const entryFields = pick(watchlistColumns, ["status", "rating", "isFavorite"])

/**
 * Saves a content to the signed-in account's watchlist, or changes its status, rating, or favorite mark.
 * One row per account per content (`watchlists_account_content_index`), so a second save updates it; a first
 * save without a status gets the column default (`plan_to_watch`).
 *
 * Nothing that reads `watchlists` is cached, so there is no tag to expire; `refresh()` re-renders the page
 * with the new entry.
 *
 * @param input - `{ contentId, status?, rating?, isFavorite? }`, validated with `saveValidator`
 * @returns `{ ok: true, data: { status, rating, isFavorite } }`, or `{ ok: false, errors }` for invalid input
 * or a content that doesn't exist
 */
export const saveWatchlist = withAuth(async (account, input: unknown) => {
  const parsed = saveValidator.safeParse(input)
  if (!parsed.success) {
    return { ok: false as const, errors: z.flattenError(parsed.error).fieldErrors }
  }

  const { contentId, ...changes } = parsed.data

  const [content] = await db
    .select({ id: schema.contents.id })
    .from(schema.contents)
    .where(eq(schema.contents.id, contentId))
    .limit(1)

  if (!content) {
    return { ok: false as const, errors: { contentId: ["This title no longer exists"] } }
  }

  const [entry] = await db
    .insert(schema.watchlists)
    .values({ accountId: account.id, contentId, ...changes })
    .onConflictDoUpdate({
      target: [schema.watchlists.accountId, schema.watchlists.contentId],
      set: changes
    })
    .returning(entryFields)

  refresh()
  return { ok: true as const, data: entry }
})
