/**
 * @page MySubscriptionsPage
 * @feature my-subscriptions
 * @purpose «اشتراكاتي»: current / past tabs with counters and subscription cards (two per page as drawn).
 * @rules Tab and page live in the URL (?tab=past&page=). Pending payment counts as current.
 *        Card + header from shared AccountSection (the title was outside the card), empty tab from shared EmptyState.
 *        Motion: the cards rise one after the other when the tab or page changes.
 * @data useMySubscriptions (lists), useSubscriptions (details of the visible cards, for the next delivery)
 * @used-by router (/account/subscriptions)
 * @spec concept §3.9-د · Figma «الحساب الشخصي(اشتراكاتي)» (الحالية، السابقة)
 */
import "@/shared/styles/motion.css"
import { ChevronLeft, Package } from "lucide-react"
import { AccountSection } from "@/shared/ui/AccountSection"
import { EmptyState } from "@/shared/ui/EmptyState"
import { Link, useSearchParams } from "react-router-dom"
import { ASSETS } from "@/lib/assets"
import type { Subscription } from "@/shared/types/api"
import { Pagination } from "@/shared/ui/Pagination"
import { QueryGate } from "@/shared/ui/QueryGate"
import { FilterTabs } from "@/shared/ui/FilterTabs"
import { useMySubscriptions, useSubscriptions, type SubscriptionTab } from "../api"
import { SubscriptionBadge, SubscriptionDates, SubscriptionProgress } from "../components/SubscriptionParts"
import { LIST_LABELS as L, PLAN_TYPE_LABELS } from "../labels"
import { SubscriptionListSkeleton } from "../components/SubscriptionsSkeleton"

const PAGE_SIZE = 2
const TABS: SubscriptionTab[] = ["current", "past"]

export function MySubscriptionsPage() {
  const [params, setParams] = useSearchParams()
  const tab: SubscriptionTab = params.get("tab") === "past" ? "past" : "current"
  const subscriptions = useMySubscriptions()
  const list = subscriptions.byTab[tab]
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const page = Math.min(pages, Math.max(1, Number(params.get("page")) || 1))
  const visible = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const details = useSubscriptions(visible.map((s) => s.id))

  const show = (next: SubscriptionTab, nextPage = 1) =>
    setParams({ ...(next === "past" && { tab: next }), ...(nextPage > 1 && { page: String(nextPage) }) }, { preventScrollReset: true })

  return (
    <AccountSection id="subscriptions-title" icon={Package} title={L.title} subtitle={L.subtitle}>

      <FilterTabs
        label={L.filters}
        items={TABS}
        value={tab}
        onChange={(item) => show(item)}
        render={(item) => `${L.tabs[item]}${!subscriptions.isPending && !subscriptions.isError ? ` (${subscriptions.byTab[item].length})` : ""}`}
        className="mt-6"
      />

      <div className="mt-6">
        <QueryGate queries={[subscriptions]} skeleton={<SubscriptionListSkeleton />}>
          {() =>
            visible.length === 0 ? (
              <EmptyState key={tab} icon={Package} message={L.empty[tab]} action={{ label: L.browse, to: "/subscriptions" }} />
            ) : (
              <>
                <ul key={`${tab}-${page}`} className="m-stagger flex flex-col gap-6">
                  {visible.map((s) => (
                    <SubscriptionCard key={s.id} subscription={s} details={details[s.id]} />
                  ))}
                </ul>
                <div className="mt-7 flex justify-center">
                  <Pagination label={L.pages} page={page} pages={pages} onPage={(next) => show(tab, next)} />
                </div>
              </>
            )
          }
        </QueryGate>
      </div>
    </AccountSection>
  )
}

function SubscriptionCard({ subscription: s, details }: { subscription: Subscription; details: Subscription | undefined }) {
  return (
    <li className="rounded-[20px] border border-(--b-stroke) bg-brand-cream p-4 sm:px-[18px] sm:py-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg leading-tight font-bold text-brand-burgundy">{s.plan.name}</h2>
          <p className="mt-2.5 text-base leading-none font-light text-(--b-text-subtle)">{PLAN_TYPE_LABELS[s.plan.plan_type]}</p>
        </div>
        <SubscriptionBadge status={s.status} />
      </div>
      <div className="mt-4 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">
        <img
          src={s.plan.image_url ?? s.plan.box.images[0]?.image_url ?? ASSETS.subscriptionBox}
          alt=""
          className="h-40 w-full shrink-0 rounded-[12px] bg-brand-sand object-cover sm:h-[125px] sm:w-[174px]"
        />
        <SubscriptionDates subscription={s} details={details} />
      </div>
      <div className="mt-4 flex flex-col items-stretch gap-4 md:flex-row md:items-center">
        <SubscriptionProgress subscription={details ?? s} />
        <Link
          to={`/account/subscriptions/${s.id}`}
          className="flex h-[46px] shrink-0 items-center justify-center gap-2 rounded-full border border-brand-burgundy px-6 text-sm leading-none font-light text-brand-burgundy outline-none transition-colors hover:bg-brand-burgundy hover:text-brand-cream focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          {L.view}
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </li>
  )
}
