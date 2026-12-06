import { describe, expect, it } from "vitest"

import { buildGrandmaSummary } from "@/features/orders/lib/grandma-summary"
import { currentQuickView, ORDER_QUICK_VIEWS } from "@/features/orders/lib/quick-views"
import { getOrderActions, isAwaitingPayment, nextStatus } from "@/features/orders/lib/status-flow"
import type { OrderDetails } from "@/features/orders/types/order.types"

function order(patch: Partial<OrderDetails>): OrderDetails {
  return {
    id: "10",
    order_type: "regular",
    is_scheduled: false,
    is_gift: false,
    status: "pending",
    payment_status: "unpaid",
    payment_method_type: "cash_on_delivery",
    grandma_name: "أم محمد",
    delivery_date: null,
    delivery_period: null,
    prepare_start_date: null,
    shipping: null,
    event: null,
    gift: null,
    customer_notes: null,
    items: [{ product_name: "مكدوس", quantity: 2 }],
    ...patch,
  } as OrderDetails
}

const kinds = (o: OrderDetails) => getOrderActions(o).map((a) => (a.kind === "advance" ? `advance:${a.to}` : a.kind))

describe("status flow", () => {
  it("nextStatus follows confirmed → preparing → ready → out_for_delivery → delivered", () => {
    expect(nextStatus("confirmed")).toBe("preparing")
    expect(nextStatus("preparing")).toBe("ready")
    expect(nextStatus("ready")).toBe("out_for_delivery")
    expect(nextStatus("out_for_delivery")).toBe("delivered")
    expect(nextStatus("delivered")).toBeNull()
    expect(nextStatus("pending")).toBeNull()
  })
  it("a cash pending order can be approved, rejected, marked paid, noted and cancelled", () => {
    expect(kinds(order({}))).toEqual(["approve", "reject", "markPaid", "deliveryNote", "cancel"])
  })
  it("an electronic pending order cannot be approved by hand (payment confirms it)", () => {
    const o = order({ payment_method_type: "electronic" })
    expect(kinds(o)).not.toContain("approve")
    expect(isAwaitingPayment(o)).toBe(true)
    expect(isAwaitingPayment(order({}))).toBe(false)
  })
  it("a confirmed shipping order advances, manages its shipment, has no delivery note", () => {
    const k = kinds(order({ status: "confirmed", order_type: "shipping", payment_status: "paid", payment_method_type: "electronic" }))
    expect(k).toEqual(["advance:preparing", "shipment", "cancel"])
  })
  it("a cancelled paid order offers only a refund", () => {
    expect(kinds(order({ status: "cancelled", payment_status: "paid" }))).toEqual(["refund"])
  })
  it("a delivered order offers nothing to change its status", () => {
    expect(kinds(order({ status: "delivered", payment_status: "paid" }))).toEqual(["deliveryNote"])
  })
})

describe("quick views", () => {
  it("each view is found back from its own filters", () => {
    for (const view of ORDER_QUICK_VIEWS) {
      expect(currentQuickView({ ...view.filters } as never)).toBe(view.id)
    }
  })
  it("a mixed filter is no quick view", () => {
    expect(currentQuickView({ order_type: "event", is_gift: true } as never)).toBeNull()
  })
})

describe("grandma summary", () => {
  it("lists the order facts and products, without customer data or prices", () => {
    const summary = buildGrandmaSummary(
      order({
        order_type: "event",
        delivery_date: "2026-12-20",
        event: { event_date: "2026-12-20", event_time: "18:00", guests_count: 40, special_notes: "بدون بصل" } as OrderDetails["event"],
        customer_notes: "اتصلوا قبل",
      })
    )
    expect(summary.text).toContain("#10")
    expect(summary.text).toContain("أم محمد")
    expect(summary.text).toContain("40")
    expect(summary.text).toContain("اتصلوا قبل — بدون بصل")
    expect(summary.products).toEqual(["• مكدوس × 2"])
    expect(summary.text).not.toMatch(/\+963|ل\.س/)
  })
})
