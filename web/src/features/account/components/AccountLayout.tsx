/**
 * @component AccountLayout
 * @feature account
 * @purpose Shell of every /account page: side menu, welcome banner and the page outlet.
 * @rules Menu items are exactly Figma's; notifications open from the header bell (/notifications). Logout asks for confirmation (LogoutDialog) first.
 *        Banner and side ornament are the designer's full-resolution watercolours (2026-12-06), cropped as Figma
 *        (object-cover: banner to the header height, ornament to 436×200). The banner fades out like Figma's: towards
 *        the greeting (the picture's own right edge, so a physical mask-r) and along its bottom.
 *        The burgundy row of the current item has radius 12 (Figma update 2026-12-05, was 6).
 *        Below lg (no mobile design in Figma) the menu is a tab strip: icon above the label, current page burgundy
 *        with an underline, logout after a divider.
 *        Motion (creative report B-ACC1): one indicator slides from the old tab to the new one instead of jumping, the
 *        burgundy row on lg+ and the underline below lg (measured with offsetLeft/Top, transform only, 340ms); the text
 *        colors cross-fade at the same pace; the page below rises in on change. No slide on first paint, on resize, or
 *        under prefers-reduced-motion. Kept apart from the in-page filter bars (FilterTabs) on purpose.
 * @data useAuth
 * @used-by router (/account)
 * @spec concept §3.9 · Figma «الحساب الشخصي» (Aside - قائمة الحساب)
 */
import "@/shared/styles/motion.css"
import "@/shared/styles/b-tokens.css"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ChevronLeft, LogOut, MapPin, Package, ShoppingBag, User, type LucideIcon } from "lucide-react"
import { NavLink, Outlet, useLocation } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { cn } from "@/lib/utils"
import { useAuth } from "@/shared/auth"
import { ACCOUNT_LABELS as L } from "../labels"
import { LogoutDialog } from "./LogoutDialog"

const LINKS: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
  { to: "/account", label: L.profile, icon: User, end: true },
  { to: "/account/addresses", label: L.addresses, icon: MapPin },
  { to: "/account/orders", label: L.orders, icon: ShoppingBag },
  { to: "/account/subscriptions", label: L.subscriptions, icon: Package },
]

// lg+: the Figma sidebar (rows, active = burgundy fill).
// Below lg: page navigation, so it must not look like the filter bars inside the pages: a tab strip with the icon
// above a short label, the current page in burgundy with an underline. Scrolls sideways inside itself if it does not fit.
const item = cn(
  "relative z-10 flex w-full flex-col items-center justify-center gap-1 rounded-[10px] px-1.5 pt-2 pb-2.5 text-xs leading-tight font-light whitespace-nowrap outline-none transition-colors duration-[340ms] focus-visible:ring-2 focus-visible:ring-brand-orange sm:text-sm",
  "lg:h-[53px] lg:flex-row lg:justify-start lg:gap-4 lg:rounded-[12px] lg:px-3 lg:py-0 lg:text-lg lg:leading-none",
)
const idle = "text-brand-ink hover:bg-brand-sand/50"
// The burgundy row (lg+) and the underline (below lg) are not on the link: one indicator slides to it (TabIndicator).
const current = "font-normal text-brand-burgundy lg:font-light lg:text-brand-cream"
const cell = "flex min-w-fit grow basis-auto border-(--b-stroke) lg:block lg:min-w-0 lg:border-b"

export function AccountLayout() {
  const { user } = useAuth()
  const [leaving, setLeaving] = useState(false)
  const { pathname } = useLocation()
  const menu = useRef<HTMLUListElement>(null)

  // Narrow phones: keep the current tab visible when the strip scrolls.
  useEffect(() => {
    menu.current?.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [pathname])

  return (
    <div className="min-h-[calc(100svh-511px)] bg-(--b-surface) pb-14">
      <Container className="grid max-w-[1384px] grid-cols-[minmax(0,1fr)] items-start gap-x-[27px] gap-y-6 pt-6 lg:grid-cols-[245px_minmax(0,1fr)] lg:pt-12">
        <aside className="rounded-[18px] border border-(--b-stroke) bg-brand-cream p-1.5 lg:rounded-[22px] lg:p-3 lg:py-6">
          <nav aria-label={L.nav}>
            <ul ref={menu} className="relative flex gap-1 overflow-x-auto [scrollbar-width:none] lg:block">
              <TabIndicator pathname={pathname} />
              {LINKS.map(({ to, label, icon: Icon, end }) => (
                <li key={to} className={cell}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      cn(item, isActive ? current : idle)
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className={cn("size-5 shrink-0 lg:size-6", !isActive && "text-brand-burgundy")} strokeWidth={1.6} aria-hidden="true" />
                        <span className="lg:flex-1">{label}</span>
                        {isActive && <ChevronLeft className="hidden size-5 lg:block" aria-hidden="true" />}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
              <li className={cn(cell, "max-lg:ms-1 max-lg:border-s max-lg:ps-1")}>
                <button
                  type="button"
                  onClick={() => setLeaving(true)}
                  className={cn(item, idle, "text-brand-burgundy")}
                >
                  <LogOut className="size-5 shrink-0 lg:size-6" strokeWidth={1.6} aria-hidden="true" />
                  {L.logout}
                </button>
              </li>
            </ul>
          </nav>
          <img
            src="/images/account-ornament.webp"
            alt=""
            className="mt-[46px] hidden aspect-[436/200] w-full rounded-[10px] object-cover lg:block"
            width={1000}
            height={571}
          />
        </aside>

        <div className="min-w-0">
          <header className="relative flex min-h-[110px] items-center gap-[26px] overflow-hidden lg:min-h-[155px]">
            <span className="grid size-20 shrink-0 place-items-center rounded-full bg-brand-sand text-brand-burgundy lg:size-[108px]">
              <User className="size-9" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div className="relative z-10 min-w-0">
              <p className="text-2xl leading-tight font-bold text-brand-burgundy">{L.hello(user?.first_name ?? "")}</p>
              <p className="mt-3 text-lg leading-none font-light text-(--b-text-subtle)">{L.welcome}</p>
            </div>
            <img
              src="/images/account-banner.webp"
              alt=""
              className="absolute end-0 top-0 hidden h-full w-[550px] object-cover object-left mask-r-from-60% mask-r-to-98% mask-b-from-82% md:block xl:h-[155px]"
              width={1400}
              height={468}
            />
          </header>
          <div key={pathname} className="m-enter mt-5">
            <Outlet />
          </div>
        </div>
      </Container>
      <LogoutDialog open={leaving} onClose={() => setLeaving(false)} />
    </div>
  )
}

/**
 * The sliding mark of the current tab: a burgundy row on lg+, an underline below lg. Placed over the link marked
 * aria-current=page (offsets inside the list, so it scrolls with the strip), and moved with a transform transition only
 * when the page changes. Hidden when no tab is current.
 */
function TabIndicator({ pathname }: { pathname: string }) {
  const row = useRef<HTMLSpanElement>(null)
  const line = useRef<HTMLSpanElement>(null)
  const placed = useRef(false)

  useLayoutEffect(() => {
    // Its own parent, not the menu ref: a child's layout effect runs before the parent's ref is attached.
    const ul = row.current?.parentElement
    if (!ul) return
    const place = (animate: boolean) => {
      const link = ul.querySelector<HTMLElement>("a[aria-current=page]")
      const cell = link?.offsetParent === ul ? null : (link?.offsetParent as HTMLElement | null)
      for (const mark of [row.current, line.current]) {
        if (!mark) continue
        if (!link) {
          mark.style.opacity = "0"
          continue
        }
        // The link sits in its <li>; the <li> is placed in the list.
        const x = link.offsetLeft + (cell?.offsetLeft ?? 0)
        const y = link.offsetTop + (cell?.offsetTop ?? 0)
        mark.style.transition = animate && placed.current ? "" : "none"
        if (mark === row.current) {
          mark.style.width = `${link.offsetWidth}px`
          mark.style.height = `${link.offsetHeight}px`
          mark.style.transform = `translate(${x}px, ${y}px)`
        } else {
          // 100px wide underline scaled to the link minus 12px a side (the old after:inset-x-3).
          const width = Math.max(link.offsetWidth - 24, 0)
          mark.style.transform = `translate(${x + 12}px, ${y + link.offsetHeight - 3}px) scaleX(${width / 100})`
        }
        mark.style.opacity = "1"
      }
      placed.current = true
    }
    place(true)
    // Re-place without sliding when the strip itself changes size (breakpoint, fonts). ResizeObserver also reports once
    // on observe(): skip that one, it would cut the slide that just started.
    let size = `${ul.offsetWidth}x${ul.offsetHeight}`
    const observer = new ResizeObserver(() => {
      const next = `${ul.offsetWidth}x${ul.offsetHeight}`
      if (next === size) return
      size = next
      place(false)
    })
    observer.observe(ul)
    return () => observer.disconnect()
  }, [pathname])

  const base = "pointer-events-none absolute top-0 left-0 opacity-0 transition-[transform,opacity] duration-[340ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
  return (
    <>
      <span ref={row} aria-hidden="true" className={cn(base, "z-0 hidden rounded-[12px] bg-brand-burgundy lg:block")} />
      <span ref={line} aria-hidden="true" className={cn(base, "z-20 h-[3px] w-[100px] origin-top-left rounded-full bg-brand-burgundy lg:hidden")} />
    </>
  )
}
