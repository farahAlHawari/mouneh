/**
 * @page OrderDetailsPage
 * @feature orders
 * @purpose One order of any type: head row, animated tracking, products and totals, info cards, review and cancel.
 * @rules «إلغاء الطلب» follows can_cancel (disabled with the support note otherwise); «تقييم المنتجات» needs an item with
 *        can_review or an existing review. Both stay visible but disabled, as drawn.
 *        Product pictures load behind a sand block, never the icon first (ProductThumb).
 * @data GET /orders/{id} (refetched every 30 s while open)
 * @realtime The status moves live (useOrderLive, socket /orders); polling stays as a fallback.
 *        Parts: components/OrderProducts (products + totals), components/ResumePayment (split for size, coach review 2026-12-05).
 * @used-by router (/account/orders/:orderId)
 * @spec concept §3.9-ج · Figma «تفاصيل طلبي» (عادي، مجدول، شحن، مناسبة، هدية، ملغى)
 * @a11y The back link is at least 24px tall (target size, a11y pass 2026-12-06).
 */
import { useState } from "react"
import { ArrowRight, ShoppingBag, Star, X } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { toApiError } from "@/shared/api"
import { dayOf, formatNumericDay } from "@/shared/lib/format"
import type { Order } from "@/shared/types/api"
import { OrderProducts as Products } from "../components/OrderProducts"
import { ResumePayment } from "../components/ResumePayment"
import { FormAlert } from "@/shared/ui/feedback"
import { QueryGate } from "@/shared/ui/QueryGate"
import { StatusBadge } from "../components/badges"
import { CancelOrderDialog } from "../components/CancelOrderDialog"
import { InfoCards } from "../components/InfoCards"
import { OrderTracking } from "../components/OrderTracking"
import { ReviewDialog } from "../components/ReviewDialog"
import { useOrder, useOrderLive, useProductImages } from "../hooks/queries"
import { DETAILS_LABELS as L, ORDERS_LABELS, typeLabel } from "../labels"
import { OrderDetailsSkeleton } from "../components/OrdersSkeleton"

export function OrderDetailsPage() {
  const { orderId = "" } = useParams()
  const order = useOrder(orderId)
  useOrderLive(orderId)
  const notFound = order.isError && toApiError(order.error).status === 404

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-3 text-[22px] leading-none font-bold text-brand-burgundy">
          <ShoppingBag className="size-6" strokeWidth={1.6} aria-hidden="true" />
          {L.title}
        </h1>
        <Link
          to="/account/orders"
          className="flex min-h-6 items-center gap-2 rounded-sm text-sm font-light text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
          {L.back}
        </Link>
      </div>
      <div className="mt-3.5">
        {notFound ? (
          <FormAlert>{L.notFound}</FormAlert>
        ) : (
          <QueryGate queries={[order.data ? { ...order, isError: false } : order]} skeleton={<OrderDetailsSkeleton />}>
            {() => order.data && <Details order={order.data} />}
          </QueryGate>
        )}
      </div>
    </>
  )
}

function Details({ order }: { order: Order }) {
  const [dialog, setDialog] = useState<"cancel" | "review" | null>(null)
  const images = useProductImages(order.items.map((i) => i.product_id))
  const canReview = order.items.some((i) => i.can_review || i.review)
  const close = () => setDialog(null)

  return (
    <div className="flex flex-col gap-[13px]">
      <dl className="grid grid-cols-2 gap-y-5 rounded-[20px] border border-(--b-stroke) bg-brand-cream px-3 py-5 sm:grid-cols-4">
        <Head label={ORDERS_LABELS.number}>
          <span dir="ltr" className="text-brand-burgundy">
            #{order.id}
          </span>
        </Head>
        <Head label={L.date}>{formatNumericDay(dayOf(order.created_at))}</Head>
        <Head label={ORDERS_LABELS.type}>{typeLabel(order)}</Head>
        <div className="flex items-center justify-center px-2 sm:border-s sm:border-(--b-stroke)">
          <StatusBadge status={order.status} type={order.order_type} className="min-h-[30px] px-4 text-center text-sm" />
        </div>
      </dl>

      <OrderTracking order={order} />

      <div className="grid items-start gap-x-4 gap-y-[13px] xl:grid-cols-[minmax(0,617fr)_minmax(0,426fr)]">
        <Products order={order} images={images} />
        <InfoCards order={order} />
      </div>
      <ResumePayment key={order.id} order={order} />

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!canReview}
          title={canReview ? undefined : L.reviewUnavailable}
          onClick={() => setDialog("review")}
          className="flex h-10 items-center gap-2 rounded-[10px] bg-brand-burgundy px-5 text-base leading-none font-light text-(--b-on-primary) outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Star className="size-4" aria-hidden="true" />
          {L.review}
        </button>
        <button
          type="button"
          disabled={!order.can_cancel}
          onClick={() => setDialog("cancel")}
          className="flex h-10 items-center gap-2 rounded-full border border-brand-burgundy px-6 text-base leading-none font-light text-brand-burgundy outline-none hover:bg-brand-burgundy/5 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:cursor-not-allowed disabled:opacity-50"
        >
          {L.cancel}
          <X className="size-4" aria-hidden="true" />
        </button>
        {!order.can_cancel && order.status !== "cancelled" && order.status !== "delivered" && (
          <p className="text-xs font-light text-(--b-text-subtle)">{L.cancelUnavailable}</p>
        )}
      </div>

      <CancelOrderDialog orderId={order.id} open={dialog === "cancel"} onClose={close} />
      <ReviewDialog order={order} images={images} open={dialog === "review"} onClose={close} />
    </div>
  )
}

function Head({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-2 text-center not-first:sm:border-s not-first:sm:border-(--b-stroke)">
      <dt className="text-sm leading-none font-light text-(--b-text-subtle)">{label}</dt>
      <dd className="text-base leading-tight font-normal">{children}</dd>
    </div>
  )
}
