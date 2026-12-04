export * from "./browse"
export * from "./content"
export * from "./control"
export * from "./import"
export * from "./library"
export * from "./watch-history"
export * from "./watchlist"

export const APP_VERSION = "v0.1-beta"

export const APP_TOKEN = "__app_auth_token"
export const APP_LOCALE = "__app_locale"
export const APP_THEME = "__app_theme"

export const ROLES = ["root", "admin", "user"] as const satisfies readonly Account.Role[]

export const ROLE_LABELS: Record<Account.Role, string> = {
  root: "Root",
  admin: "Admin",
  user: "User"
}

/**
 * Roles that run the control panel (`/ctrl`) and nothing else: they never use the site's pages (`isStaff`).
 */
export const STAFF_ROLES: readonly Account.Role[] = ["root", "admin"]

/**
 * Roles for control panel actions that can't be undone, such as deleting a content with its files on disk.
 */
export const ROOT_ROLES: readonly Account.Role[] = ["root"]

export const TOKEN = {
  PREFIX: "luminous",
  /**
   * Token lifetime in days: `keepLoggedIn` gets the long one.
   */
  LIFETIME_DAYS: { short: 1, long: 365 } as const
}
