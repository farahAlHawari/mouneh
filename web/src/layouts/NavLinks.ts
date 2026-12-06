/**
 * @module NavLinks
 * @feature foundation
 * @purpose Shared destination and label definitions for primary navigation.
 * @rules Keep desktop/mobile ordering aligned; «من نحن» is last in the primary menu.
 */
import { ROUTES } from "@/lib/routes"
import { parsePath, type Location } from "react-router-dom"

export function isSearchOnlyNavigation(location: Location, to: string) {
  const { pathname, search = "", hash } = parsePath(to)
  return pathname === location.pathname && !hash && search !== location.search
}

export const navLinkTypography = "font-sans text-xl leading-none tracking-normal"

export type NavLinkItem = {
  to: string
  label: string
  end?: boolean
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  { to: "/", label: "الرئيسية", end: true },
  { to: "/products", label: "المنتجات" },
  { to: ROUTES.grandmas, label: "جداتنا" },
  { to: "/subscriptions", label: "الاشتراكات" },
]

export const BOXES_LINK = { to: ROUTES.boxes, label: "الصناديق" }

export const MENU_LINKS: readonly NavLinkItem[] = [
  ...NAV_LINKS,
  { to: ROUTES.shipping, label: "الشحن الخارجي" },
  { to: "/events", label: "المناسبات" },
  { to: ROUTES.about, label: "من نحن" },
]
