import { describe, expect, it } from "vitest"

import { ordersLabels } from "@/features/orders/labels"
import { isRefundAmount, refundSchema, shipmentSchema } from "@/features/orders/validation/order-forms.schema"

const a = ordersLabels.actions

describe("order action schemas", () => {
  it("needs a tracking number that is not only spaces", () => {
    const r = shipmentSchema.safeParse({ tracking: "   ", company: "" })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0]).toMatchObject({ path: ["tracking"], message: a.trackingRequired })
    expect(shipmentSchema.safeParse({ tracking: "TR-1", company: "" }).success).toBe(true)
  })

  it("accepts refund amounts above zero with at most two decimals", () => {
    expect(isRefundAmount("10")).toBe(true)
    expect(isRefundAmount("0.01")).toBe(true)
    expect(isRefundAmount("12.5")).toBe(true)
    for (const bad of ["", " ", "0", "-3", "1.234", "abc"]) expect(isRefundAmount(bad)).toBe(false)
  })

  it("reports each refund field under its own name", () => {
    const r = refundSchema.safeParse({ amount: "0", reason: "" })
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(["amount", "reason"])
  })
})
