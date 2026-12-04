/**
 * Kind tabs shared by the account's own lists (watch history and watchlists). `All` covers the general kinds.
 */
export const LIBRARY_GENERAL_KINDS = ["anime", "movie", "series"] as const

/**
 * Kind tabs for `ADULT_KINDS`: shown after a divider, and never part of `All`.
 */
export const LIBRARY_ADULT_KINDS = ["anime_ecchi", "movie_adult"] as const

/**
 * Kind tabs for the URL; each one matches one or more `contents.kind` (see `LIBRARY_KIND_FILTERS`).
 */
export const LIBRARY_KINDS = [...LIBRARY_GENERAL_KINDS, ...LIBRARY_ADULT_KINDS] as const

export type LibraryKind = (typeof LIBRARY_KINDS)[number]

/**
 * The `contents.kind` values each kind tab matches.
 */
export const LIBRARY_KIND_FILTERS: Record<LibraryKind, Content.Kind[]> = {
  anime: ["anime_series"],
  movie: ["movie"],
  series: ["tv_series", "series", "shows"],
  anime_ecchi: ["anime_ecchi"],
  movie_adult: ["movie_adult"]
}

export const LIBRARY_KIND_LABELS: Record<LibraryKind, string> = {
  anime: "Anime",
  movie: "Movie",
  series: "Series",
  anime_ecchi: "Anime Ecchi",
  movie_adult: "Movie Adult"
}
