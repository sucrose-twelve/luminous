import type { NavLink } from "@/constants/navigation"

/**
 * Whether `href` is the section the visitor is in: the section itself or one of its nested pages.
 */
export function isNavActive(pathname: string, href: NavLink["href"]) {
  return pathname === href || pathname.startsWith(`${href}/`)
}
