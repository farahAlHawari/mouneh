/**
 * @component HeaderActions
 * @feature header-actions
 * @purpose Contract #3: header buttons — profile, notifications (unread count), cart (line count), in Figma order.
 * @rules Colors (Figma Nav): beige buttons (50px, radius 8) with ink icons; the icon of the current page is burgundy.
 *        On the home page (burgundy header): beige at 30% with a beige border and beige icons; below desktop the buttons
 *        lose their background and the icons stay beige (ink on the other pages), badges cream there.
 *        /account* and /notifications show GuestPage to a visitor.
 *        Below desktop, the profile link is in the navigation drawer.
 *        Also mounts what every page needs: the opening Splash (shared/splash), CartFeedback, the session cache guard, the notifications socket (customers)
 *        the «مساعد مونة» chat (shared/chatbot, lazy: its own chunk, socket opened on first use) and (dev only) the query devtools
 *        (bottom right, away from the chat button at the bottom left).
 * @rules Motion: a badge pops in, and pops again when its number changes; the bell rings left and right for 1s and the cart hops only
 *        when their count goes up (a real new notification / product), never on first paint or a refetch.
 *        The cart link is the landing spot (data-cart-target) of the product that flies in after «أضف للسلة».
 * @data useCart().cartCount, useUnreadCount
 * @used-by layouts/Navbar (A)
 * @spec Figma header · concept §3.9-هـ
 */
import "@/shared/styles/motion.css"
import { lazy, Suspense } from "react"
import { Bell, ShoppingCart, User, type LucideIcon } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useSessionCache } from "@/shared/auth/useSessionCache"
import { useNotificationsSocket } from "@/shared/realtime/useNotificationsSocket"
import { useCart } from "@/shared/cart"
import { CartFeedback } from "@/shared/cart/CartFeedback"
import { useUnreadCount } from "@/shared/notifications/notifications"
import { useBump } from "@/shared/lib/useBump"
import { Splash } from "@/shared/splash/Splash"

const ChatWidget = lazy(() => import("@/shared/chatbot/ChatWidget"))

const Devtools = import.meta.env.DEV
  ? lazy(() => import("@tanstack/react-query-devtools").then((m) => ({ default: m.ReactQueryDevtools })))
  : null


export function HeaderActions() {
  useSessionCache()
  useNotificationsSocket()
  const { cartCount } = useCart()
  const unread = useUnreadCount()
  const { pathname } = useLocation()
  const onNotifications = pathname === "/notifications"
  const onHome = pathname === "/"
  return (
    <div className="flex items-center gap-2 max-xl:col-start-3 max-xl:row-start-1 max-xl:justify-self-end">
      <Action to="/account" label="حسابي" icon={User} active={pathname.startsWith("/account")} onHome={onHome} className="max-xl:hidden" />
      <Action to="/notifications" label="الإشعارات" icon={Bell} count={unread} active={onNotifications} onHome={onHome} motion="m-swing" />
      <Action to="/cart" label="سلة التسوق" icon={ShoppingCart} count={cartCount} active={pathname === "/cart"} onHome={onHome} motion="m-hop" cartTarget />
      <Splash />
      <CartFeedback />
      <Suspense>
        <ChatWidget />
      </Suspense>
      {Devtools && (
        <Suspense>
          <Devtools buttonPosition="bottom-right" />
        </Suspense>
      )}
    </div>
  )
}

type ActionProps = {
  to: string
  label: string
  icon: LucideIcon
  count?: number
  active: boolean
  /** Burgundy header: translucent beige buttons, beige icons. */
  onHome: boolean
  className?: string
  /** Played on the icon when the count goes up (a new notification, an added product). */
  motion?: "m-swing" | "m-hop"
  /** Where an added product lands (shared/cart/fly-to-cart). */
  cartTarget?: boolean
}

function Action({ to, label, icon: Icon, count = 0, active, onHome, className, motion, cartTarget }: ActionProps) {
  const changed = useBump(count)
  const rose = useBump(count, (next, previous) => next > previous)
  return (
    <Link
      to={to}
      aria-label={count ? `${label} (${count})` : label}
      aria-current={active ? "page" : undefined}
      data-cart-target={cartTarget || undefined}
      className={cn(
        "m-press relative grid size-10 place-items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-orange xl:size-[50px]",
        onHome
          ? "text-brand-sand hover:bg-brand-sand/15 xl:border xl:border-brand-sand xl:bg-brand-sand/30 xl:hover:bg-brand-sand/45"
          : cn("hover:bg-brand-sand/70 xl:bg-brand-sand", active ? "text-brand-burgundy" : "text-brand-ink"),
        className,
      )}
    >
      <Icon key={`icon-${rose}`} className={cn("size-[22px]", rose > 0 && motion)} aria-hidden="true" />
      {count > 0 && (
        <span
          key={`badge-${changed}`}
          aria-hidden="true"
          className={cn(changed > 0 ? "m-pop" : "m-pop-in", "absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full px-1 text-xs leading-none", onHome ? "bg-brand-cream text-brand-burgundy" : "bg-brand-burgundy text-brand-cream")}
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  )
}
