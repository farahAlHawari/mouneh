/**
 * @page OrdersPage
 * @feature orders
 * @purpose «طلباتي»: status tabs with counters, order cards and pagination (3 per page as drawn).
 * @rules The URL is the source of truth (?tab=&page=&limit=, defaults left out); a new tab restarts at page 1, and a page past
 *        the end goes to the last one. Motion: the cards come in one after another when a new list arrives (keyed by its
 *        orders, so the dimmed previous page does not replay); a card lifts on hover. OrderSummary has no picture, so the card image depends on the order
 *        type, and no period, so only the date is shown (ط2).
 *        Card + header from shared AccountSection, empty list from shared EmptyState.
 * @data GET /orders?status_group
 * @used-by router (/account/orders)
 * @spec concept §3.9-ج · Figma «الحساب الشخصي(طلباتي)»
 */
import "@/shared/styles/motion.css"
import { useEffect } from "react"
import { ChevronLeft, ShoppingBag } from "lucide-react"
import { AccountSection } from "@/shared/ui/AccountSection"
import { EmptyState } from "@/shared/ui/EmptyState"
import { Link, useSearchParams } from "react-router-dom"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"
import { dayOf, formatMoney, formatNumericDay } from "@/shared/lib/format"
import type { OrderSummary, OrderType } from "@/shared/types/api"
import { Pagination } from "@/shared/ui/Pagination"
import { QueryGate } from "@/shared/ui/QueryGate"
import { FilterTabs } from "@/shared/ui/FilterTabs"
import type { StatusGroup } from "../api"
import { PaymentBadge, StatusBadge } from "../components/badges"
import { PAGE_SIZE, STATUS_GROUPS, useOrderCounts, useOrders } from "../hooks/queries"
import { ORDERS_LABELS as L, typeLabel } from "../labels"
import { OrderListSkeleton } from "../components/OrdersSkeleton"

const IMAGES: Record<OrderType, string> = {
  regular: ASSETS.mounehBox,
  shipping: ASSETS.giftBasketPickles,
  event: ASSETS.hospitalityTable,
}

export function OrdersPage() {
  const [params, setParams] = useSearchParams()
  const group = STATUS_GROUPS.find((g) => g === params.get("tab")) ?? "all"
  const page = Math.max(1, Math.trunc(Number(params.get("page"))) || 1)
  const counts = useOrderCounts()
  const limit = readLimit(params.get("limit"))
  const orders = useOrders(group, page, limit)
  const lastPage = orders.isPlaceholderData ? undefined : orders.data?.meta.total_pages

  const query = (tab: StatusGroup, nextPage: number) => ({
    ...(tab !== "all" && { tab }),
    ...(nextPage > 1 && { page: String(nextPage) }),
    ...(limit !== PAGE_SIZE && { limit: String(limit) }),
  })
  const show = (tab: StatusGroup, nextPage = 1) => setParams(query(tab, nextPage), { preventScrollReset: true })

  useEffect(() => {
    if (lastPage !== undefined && page > Math.max(1, lastPage)) setParams(query(group, lastPage), { replace: true, preventScrollReset: true })
  })

  return (
    <AccountSection id="orders-title" icon={ShoppingBag} title={L.title} subtitle={L.subtitle}>

      <FilterTabs
        label={L.filters}
        items={STATUS_GROUPS}
        value={group}
        onChange={(tab) => show(tab)}
        render={(tab) => `${L.tabs[tab]}${counts[tab] !== undefined ? ` (${counts[tab]})` : ""}`}
        className="mt-5"
      />

      <div className="mt-2.5">
        <QueryGate queries={[orders]} skeleton={<OrderListSkeleton count={limit} />}>
          {() => {
            const { data, meta } = orders.data!
            if (data.length === 0) {
              return (
                <EmptyState key={group} icon={ShoppingBag} message={L.empty} action={{ label: L.browse, to: "/products" }} />
              )
            }
            const from = (page - 1) * limit + 1
            return (
              <>
                <ul
                  key={data.map((order) => order.id).join()}
                  className={cn("m-stagger flex flex-col gap-3 transition-opacity", orders.isPlaceholderData && "opacity-60")}
                >
                  {data.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-light text-(--b-text-subtle)">
                  <p>{L.range(from, from + data.length - 1, meta.total)}</p>
                  <Pagination label={L.pages} page={page} pages={meta.total_pages} onPage={(next) => show(group, next)} />
                  <p className="max-sm:hidden">{L.perPage(limit)}</p>
                </div>
              </>
            )
          }}
        </QueryGate>
      </div>
    </AccountSection>
  )
}

function readLimit(value: string | null): number {
  const limit = Number(value)
  return Number.isInteger(limit) && limit >= 1 && limit <= 100 ? limit : PAGE_SIZE
}

const cell = "flex min-w-0 flex-col items-center justify-center gap-2.5 text-center xl:border-s xl:border-(--b-stroke) xl:px-3"

function OrderCard({ order }: { order: OrderSummary }) {
  return (
    <li className="m-press grid grid-cols-2 items-center gap-x-3 gap-y-5 rounded-[18px] border border-(--b-stroke) bg-brand-cream p-3 hover:-translate-y-0.5 hover:shadow-[0_8px_22px_rgb(83_60_37/0.10)] active:translate-y-0 motion-reduce:hover:translate-y-0 xl:grid-cols-[110px_1.15fr_1.1fr_1.25fr_1.15fr_auto]">
      <div className="flex flex-col items-center gap-2 max-xl:col-span-2 max-xl:flex-row max-xl:justify-between">
        <StatusBadge status={order.status} type={order.order_type} className="text-center" />
        <img
          src={IMAGES[order.order_type]}
          alt=""
          className="h-[76px] w-full rounded-[12px] bg-brand-sand object-cover max-xl:order-first max-xl:w-[108px]"
        />
      </div>
      <Cell label={L.number}>
        <span dir="ltr" className="text-base font-normal text-brand-burgundy">
          #{order.id}
        </span>
        <span className="text-xs font-light text-(--b-text-subtle)">{L.onDate(formatNumericDay(dayOf(order.created_at)))}</span>
      </Cell>
      <Cell label={L.type}>
        <span className="text-base leading-tight font-normal">{typeLabel(order)}</span>
      </Cell>
      <Cell label={L.total}>
        <span className="text-base font-bold whitespace-nowrap text-brand-burgundy">{formatMoney(order.total_amount)}</span>
        <PaymentBadge status={order.payment_status} />
      </Cell>
      <Cell label={order.order_type === "shipping" ? L.sendDate : L.deliveryDate}>
        <span className="text-base font-normal">
          {order.delivery_date && order.status !== "cancelled" ? formatNumericDay(order.delivery_date) : "—"}
        </span>
      </Cell>
      <div className="max-xl:col-span-2 xl:border-s xl:border-(--b-stroke) xl:ps-3">
        <Link
          to={`/account/orders/${order.id}`}
          className="flex h-[46px] items-center justify-center gap-2 rounded-full border border-brand-burgundy px-3.5 text-sm leading-none font-light whitespace-nowrap text-brand-burgundy outline-none transition-colors hover:bg-brand-burgundy hover:text-brand-cream focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          {L.view}
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </li>
  )
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={cell}>
      <span className="text-xs leading-none font-light text-(--b-text-subtle)">{label}</span>
      {children}
    </div>
  )
}
