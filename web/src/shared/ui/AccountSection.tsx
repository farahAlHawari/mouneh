/**
 * @component AccountSection
 * @module shared/ui
 * @purpose The one card + header of every «حسابي» section (addresses, orders, subscriptions): icon, title (h1),
 *          subtitle and an optional action at the end, with the section content under it.
 * @rules The title is always inside the card (coach review 2026-12-05: «اشتراكاتي» had it outside).
 * @used-by AddressesPage, OrdersPage, MySubscriptionsPage
 */
import "@/shared/styles/b-tokens.css"
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

type AccountSectionProps = {
  id: string
  icon: LucideIcon
  title: string
  subtitle: string
  action?: ReactNode
  children: ReactNode
}

export function AccountSection({ id, icon: Icon, title, subtitle, action, children }: AccountSectionProps) {
  return (
    <section aria-labelledby={id} className="rounded-[22px] border border-(--b-stroke) bg-brand-cream/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 id={id} className="flex items-center gap-3 text-2xl leading-none font-bold text-brand-burgundy">
            <Icon className="size-6" strokeWidth={1.6} aria-hidden="true" />
            {title}
          </h1>
          <p className="mt-3 text-base leading-none font-light text-(--b-text-subtle)">{subtitle}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
