import { describe, expect, it } from "vitest"

import { initialProductValues, productFormSchema } from "@/features/products/validation/product.schema"
import { initialPlanFields, planSchema, refundableAmount, refundSchema } from "@/features/subscriptions/validation/subscription.schema"

const product = { ...initialProductValues(null), name: "مكدوس", category_id: "1", grandma_id: "2", price: "12.5", sale_unit: "كيلو", stock: "4" }

describe("product form (Part A)", () => {
  it("a ready product passes and empty texts become null", () => {
    const result = productFormSchema.parse(product)
    expect(result.price).toBe(12.5)
    expect(result.season_id).toBeNull()
    expect(result.description).toBeNull()
    expect(result.stock).toBe(4)
  })
  it("ready needs stock; made to order needs a lead time and drops the stock", () => {
    expect(productFormSchema.safeParse({ ...product, stock: "" }).success).toBe(false)
    expect(productFormSchema.safeParse({ ...product, fulfillment_type: "made_to_order" }).success).toBe(false)
    const result = productFormSchema.parse({ ...product, fulfillment_type: "made_to_order", lead_time_days: "3" })
    expect(result.stock).toBeNull()
    expect(result.allow_scheduling).toBe(true)
  })
  it("rejects bad ids and prices", () => {
    expect(productFormSchema.safeParse({ ...product, category_id: "x" }).success).toBe(false)
    expect(productFormSchema.safeParse({ ...product, price: "1.001" }).success).toBe(false)
    expect(productFormSchema.safeParse({ ...product, price: "-1" }).success).toBe(false)
  })
})

describe("subscription plan and refund (Part A)", () => {
  const plan = { ...initialPlanFields(null), grandma_id: "1", box_id: "2", name: "أسبوعي", price: "100", duration_days: "30", deliveries_count: "4" }
  it("a complete plan passes; image link must be http(s)", () => {
    expect(planSchema.parse(plan).price).toBe(100)
    expect(planSchema.safeParse({ ...plan, image_url: "ftp://x" }).success).toBe(false)
    expect(planSchema.parse({ ...plan, image_url: "" }).image_url).toBeUndefined()
  })
  it("counts must be whole numbers from 1", () => {
    expect(planSchema.safeParse({ ...plan, duration_days: "0" }).success).toBe(false)
    expect(planSchema.safeParse({ ...plan, deliveries_count: "2.5" }).success).toBe(false)
  })
  it("refund needs a positive amount and a reason", () => {
    expect(refundSchema.safeParse({ amount: "0", reason: "x" }).success).toBe(false)
    expect(refundSchema.safeParse({ amount: "10", reason: " " }).success).toBe(false)
    expect(refundSchema.parse({ amount: "10.5", reason: "تأخير" }).amount).toBe(10.5)
  })
  it("refundableAmount = succeeded payments − recorded refunds, never below 0", () => {
    const sub = (payments: { status: string; amount: number }[], refunds: { amount: number }[]) =>
      ({ payment_transactions: payments, refunds }) as never
    expect(refundableAmount(sub([{ status: "succeeded", amount: 100.1 }, { status: "failed", amount: 50 }], [{ amount: 30.05 }]))).toBe(70.05)
    expect(refundableAmount(sub([{ status: "succeeded", amount: 10 }], [{ amount: 20 }]))).toBe(0)
    expect(refundableAmount({ payment_transactions: undefined, refunds: [] } as never)).toBeUndefined()
  })
})
