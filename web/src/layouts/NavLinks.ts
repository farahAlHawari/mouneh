/**
 * @module layouts/NavLinks
 * @purpose روابط التنقل المشتركة: الهيدر (MENU_LINKS) والموبايل والفوتر (NAV_LINKS + الصناديق).
 * @rules النصوص والترتيب حسب Figma «الصفحة الرئيسية»؛ الديسكتوب والموبايل بنفس الترتيب، و«من نحن» آخر رابط.
 * @used-by Navbar, MobileNav, Footer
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

/** «من نحن»: آخر رابط بالهيدر والموبايل بس (Figma، مش بالفوتر). */
export const ABOUT_LINK = { to: ROUTES.about, label: "من نحن" }

export const MENU_LINKS: readonly NavLinkItem[] = [
  ...NAV_LINKS,
  { to: ROUTES.shipping, label: "الشحن الخارجي" },
  { to: "/events", label: "المناسبات" },
  ABOUT_LINK,
]
