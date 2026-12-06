/**
 * @component EmptyState
 * @module shared/ui
 * @purpose The one empty state of the account pages and notifications: icon in a sand circle, message, and an
 *          optional action (link or button) (coach review 2026-12-05: each page had its own shape).
 * @rules `size="large"` = the notifications Figma frame (88px circle, Bold 32); default = inside an account card.
 * @used-by AddressesPage, OrdersPage, MySubscriptionsPage, NotificationsPage
 */
import "@/shared/styles/b-tokens.css"
import "@/shared/styles/motion.css"
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"

type EmptyStateProps = {
  icon: LucideIcon
  message: string
  action?: { label: string; to: string } | { label: string; onClick: () => void }
  size?: "default" | "large"
  className?: string
  children?: ReactNode
}

const actionClass =
  "grid h-[46px] place-items-center rounded-[10px] bg-brand-burgundy px-8 text-base font-light text-(--b-on-primary) outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange"

export function EmptyState({ icon: Icon, message, action, size = "default", className, children }: EmptyStateProps) {
  const large = size === "large"
  return (
    <div className={cn("m-enter flex flex-col items-center gap-5 py-14 text-center", className)}>
      <span
        className={cn(
          "grid place-items-center rounded-full bg-brand-sand text-brand-burgundy",
          large ? "size-[72px] md:size-[88px]" : "size-16",
        )}
      >
        <Icon className={large ? "size-8 md:size-10" : "size-7"} strokeWidth={large ? 2 : 1.6} aria-hidden="true" />
      </span>
      <p className={large ? "text-2xl leading-tight font-bold text-brand-burgundy md:text-[32px]" : "text-lg font-light text-(--b-text-soft)"}>
        {message}
      </p>
      {children}
      {action && ("to" in action ? (
        <Link to={action.to} className={actionClass}>{action.label}</Link>
      ) : (
        <button type="button" onClick={action.onClick} className={actionClass}>{action.label}</button>
      ))}
    </div>
  )
}
