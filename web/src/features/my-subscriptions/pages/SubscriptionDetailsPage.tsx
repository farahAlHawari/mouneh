/**
 * @page SubscriptionDetailsPage
 * @feature my-subscriptions
 * @purpose One subscription: dates, delivered / remaining counters, the deliveries table and the cancellation request.
 * @rules - Cancellation is a request reviewed by the admin: active or pending payment, without a pending request.
 *        - Pending payment (not drawn in Figma) adds the payment deadline and a link to finish paying.
 * @data GET /subscriptions/{id}; the dialog posts the cancellation request
 * @used-by router (/account/subscriptions/:subscriptionId)
 * @spec concept §3.9-د, §6 · swagger Subscription · Figma «الحساب الشخصي(تفاصيل اشتراكاتي)»
 * @a11y The back link is at least 24px tall (target size, a11y pass 2026-12-06).
 */
import { useState, type ReactNode } from "react"
import { ArrowRight, Calendar, CircleCheck, CircleX, Info, Package, type LucideIcon } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { ASSETS } from "@/lib/assets"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"
import { toApiError } from "@/shared/api"
import { dayOf, formatNumericDay, timeOf } from "@/shared/lib/format"
import type { Subscription } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { QueryGate } from "@/shared/ui/QueryGate"
import { useSubscription } from "../api"
import { CancelSubscriptionDialog } from "../components/CancelSubscriptionDialog"
import { DeliveryBadge, SubscriptionBadge } from "../components/SubscriptionParts"
import { DETAILS_LABELS as L, LIST_LABELS, PLAN_TYPE_LABELS } from "../labels"
import { SubscriptionDetailsSkeleton } from "../components/SubscriptionsSkeleton"

export function SubscriptionDetailsPage() {
  const { subscriptionId = "" } = useParams()
  const query = useSubscription(subscriptionId)
  const notFound = query.isError && toApiError(query.error).status === 404
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-3 text-[22px] leading-none font-bold text-brand-burgundy">
          <Calendar className="size-8" strokeWidth={1.5} aria-hidden="true" />
          {L.title}
        </h1>
        <Link
          to="/account/subscriptions"
          className="flex min-h-6 items-center gap-2 rounded-sm text-sm font-light text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
          {L.back}
        </Link>
      </div>
      <div className="mt-5">
        {notFound ? (
          <FormAlert>{L.notFound}</FormAlert>
        ) : (
          <QueryGate queries={[query]} skeleton={<SubscriptionDetailsSkeleton />}>{() => query.data && <Details subscription={query.data} />}</QueryGate>
        )}
      </div>
    </>
  )
}

function Details({ subscription: s }: { subscription: Subscription }) {
  const done = s.deliveries_done ?? 0
  const remaining = s.deliveries_remaining ?? Math.max(0, s.plan.deliveries_count - done)
  return (
    <div className="flex flex-col gap-5">
      <article className="flex flex-col gap-5 rounded-[19px] border border-(--b-stroke) bg-brand-cream p-4 sm:p-[22px] sm:pt-[27px] lg:flex-row lg:items-center">
        <img
          src={s.plan.image_url ?? s.plan.box.images[0]?.image_url ?? ASSETS.subscriptionBox}
          alt=""
          className="h-44 w-full shrink-0 rounded-[12px] bg-brand-sand object-cover lg:h-[168px] lg:w-[234px]"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl leading-tight font-bold text-brand-burgundy">{s.plan.name}</h2>
              <p className="mt-2 text-sm leading-none font-light text-(--b-text-subtle)">{PLAN_TYPE_LABELS[s.plan.plan_type]}</p>
            </div>
            <SubscriptionBadge status={s.status} withIcon />
          </div>
          <dl className="mt-3 grid grid-cols-2 rounded-[13px] border border-(--b-stroke)/70 bg-brand-sand/35 pt-4 pb-3">
            <Cell icon={Calendar} label={LIST_LABELS.start}>
              {formatNumericDay(s.start_date)}
            </Cell>
            <Cell icon={Calendar} label={LIST_LABELS.end}>
              {s.end_date ? formatNumericDay(s.end_date) : LIST_LABELS.none}
            </Cell>
          </dl>
          <dl className="mt-3 grid grid-cols-2 border-t border-(--b-stroke)/70 pt-3">
            <Cell icon={CircleCheck} olive label={L.done}>
              {done}
            </Cell>
            <Cell icon={Package} label={L.remaining}>
              {remaining}
            </Cell>
          </dl>
        </div>
      </article>

      <Deliveries subscription={s} />
      {s.status === "pending_payment" && <PaymentBar subscription={s} />}
      {(s.status === "active" || s.status === "pending_payment") && <CancelBar subscription={s} />}
    </div>
  )
}

function Cell({ icon: Icon, olive, label, children }: { icon: LucideIcon; olive?: boolean; label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-2 py-1 text-center not-first:border-s not-first:border-(--b-stroke)/70">
      <dt className="flex items-center gap-2 text-sm leading-none font-light text-(--b-text-subtle)">
        <Icon className={cn("size-5 shrink-0", olive ? "text-brand-olive" : "text-brand-burgundy")} strokeWidth={1.6} aria-hidden="true" />
        {label}
      </dt>
      <dd className="text-lg leading-none font-bold sm:text-xl">{children}</dd>
    </div>
  )
}

const cell = "px-2 py-3 text-center"

function Deliveries({ subscription: s }: { subscription: Subscription }) {
  const deliveries = [...(s.deliveries ?? [])].sort((a, b) => a.delivery_date.localeCompare(b.delivery_date))
  return (
    <section
      aria-labelledby="deliveries-title"
      className="rounded-[19px] border border-(--b-stroke) bg-brand-cream p-3 shadow-[0_2px_8px_rgb(83_60_37/0.05)] sm:p-5"
    >
      <h2 id="deliveries-title" className="flex items-center gap-2 px-2 text-lg leading-tight font-bold text-brand-burgundy">
        <Package className="size-6 shrink-0" strokeWidth={1.6} aria-hidden="true" />
        {L.deliveries}
      </h2>
      {deliveries.length === 0 ? (
        <p className="mt-4 px-2 pb-2 text-sm font-light text-(--b-text-soft)">{L.noDeliveries}</p>
      ) : (
        <div className="mt-[22px] overflow-hidden rounded-[13px] border border-(--b-stroke)/70">
          <table className="w-full table-fixed text-sm sm:text-base">
            <thead className="bg-brand-sand text-sm">
              <tr>
                <th scope="col" className={cn(cell, "font-normal")}>
                  {L.delivery}
                </th>
                <th scope="col" className={cn(cell, "font-normal")}>
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="size-[18px] text-brand-burgundy max-sm:hidden" strokeWidth={1.6} aria-hidden="true" />
                    {L.date}
                  </span>
                </th>
                <th scope="col" className={cn(cell, "font-normal")}>
                  {L.status}
                </th>
              </tr>
            </thead>
            <tbody>
              {deliveries.map((d, i) => (
                <tr key={d.id} className="border-t border-(--b-stroke)/70">
                  <th scope="row" className={cn(cell, "font-normal")}>
                    <span className="mx-auto grid w-fit grid-cols-[32px_minmax(0,4.5rem)] items-center gap-3 text-start max-sm:grid-cols-[28px_auto] max-sm:gap-2">
                      <span className="grid size-8 place-items-center rounded-full bg-brand-sand text-(--b-text-soft) max-sm:size-7">{i + 1}</span>
                      {L.ordinal(i + 1)}
                    </span>
                  </th>
                  <td className={cn(cell, "font-normal")}>{formatNumericDay(d.delivery_date)}</td>
                  <td className={cell}>
                    <DeliveryBadge status={d.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

const bar = "flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-[14px] border px-4 py-4 sm:px-6"
const barText = "flex min-w-0 items-center gap-2.5 text-sm leading-snug font-normal"
const barButton =
  "flex min-h-10 items-center justify-center gap-2 rounded-[10px] border border-brand-burgundy px-6 text-sm leading-none font-normal outline-none focus-visible:ring-2 focus-visible:ring-brand-orange max-sm:w-full"

function PaymentBar({ subscription: s }: { subscription: Subscription }) {
  const deadline = s.payment_deadline ? `${formatNumericDay(dayOf(s.payment_deadline))} · ${timeOf(s.payment_deadline)}` : ""
  return (
    <section className={cn(bar, "border-brand-orange/40 bg-(--b-notice) text-(--b-notice-text)")}>
      <p className={barText}>
        <Info className="size-[22px] shrink-0" strokeWidth={1.7} aria-hidden="true" />
        {L.payNotice(deadline)}
      </p>
      <Link to={ROUTES.subscriptionPayment(String(s.plan.id), String(s.id))} className={cn(barButton, "bg-brand-burgundy text-(--b-on-primary) hover:opacity-90")}>
        {L.pay}
      </Link>
    </section>
  )
}

function CancelBar({ subscription: s }: { subscription: Subscription }) {
  const [open, setOpen] = useState(false)
  const requests = s.cancellation_requests ?? []
  const pending = requests.some((r) => r.status === "pending")
  const rejected = requests.some((r) => r.status === "rejected")
  return (
    <section className={cn(bar, "border-brand-burgundy/20 bg-brand-burgundy/10")}>
      <p className={barText}>
        <Info className="size-[22px] shrink-0 text-brand-burgundy" strokeWidth={1.7} aria-hidden="true" />
        {pending ? L.cancelPending : rejected ? L.cancelRejected : L.cancelReview}
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => setOpen(true)}
        className={cn(barButton, "bg-brand-cream/40 text-brand-burgundy enabled:hover:bg-brand-cream disabled:cursor-not-allowed disabled:opacity-50")}
      >
        {L.cancel}
        <CircleX className="size-4" aria-hidden="true" />
      </button>
      <CancelSubscriptionDialog subscription={s} open={open} onClose={() => setOpen(false)} />
    </section>
  )
}
