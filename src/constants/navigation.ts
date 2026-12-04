/**
 * The site's main sections, shared by the header and the footer. Only routes that exist belong here. There is
 * no home page: `/` redirects to `/browse` (`next.config.ts`).
 */
export const NAV_LINKS = [{ href: "/browse", label: "Browse" }] as const

export type NavLink = (typeof NAV_LINKS)[number]
