import type { CartItem } from "@/shared/cart"
import type { OrderPreview } from "@/shared/types/api"
import { describe, expect, it } from "vitest"
import { requiresPriceConsent } from "./checkout-pricing"

const cartItem: CartItem = {
  productId: "product-1",
  name: "مربى المشمش",
  imageUrl: null,
  unitPrice: 20,
  saleUnit: "مرطبان",
  grandma: { id: "grandma-1", name: "أمينة" },
  isBox: false,
  fulfillmentType: "ready",
  allowScheduling: true,
  leadTimeDays: null,
  quantity: 2,
}

function makeQuote(overrides: Partial<OrderPreview> = {}): OrderPreview {
  return {
    order_type: "regular",
    grandma: { id: "grandma-1", name: "أمينة" },
    is_scheduled: false,
    scheduling_required: false,
    items: [{
      product_id: "product-1",
      name: "مربى المشمش",
      quantity: 2,
      unit_price: 20,
      line_total: 40,
    }],
    subtotal: 40,
    fee_amount: 5,
    total_amount: 45,
    ...overrides,
  }
}

describe("checkout price consent", () => {
  it("does not request consent when the server quote matches the cart snapshot", () => {
    expect(requiresPriceConsent([cartItem], makeQuote(), 45)).toEqual({
      changes: [],
      required: false,
    })
  })

  it("reports line-item price changes using the server quote and the cart snapshot", () => {
    const result = requiresPriceConsent(
      [cartItem],
      makeQuote({
        items: [{
          product_id: "product-1",
          name: "مربى المشمش",
          quantity: 2,
          unit_price: 25,
          line_total: 50,
        }],
        subtotal: 50,
        total_amount: 55,
      }),
      45,
    )

    expect(result).toEqual({
      changes: [{ name: "مربى المشمش", before: 20, now: 25 }],
      required: true,
    })
  })

  it("requires consent for a changed server total even when the item unit price is unchanged", () => {
    expect(requiresPriceConsent(
      [cartItem],
      makeQuote({ fee_amount: 10, total_amount: 50 }),
      45,
    )).toEqual({ changes: [], required: true })
  })

  it("does not infer a total change when no previous total exists, unless consent is forced", () => {
    expect(requiresPriceConsent([cartItem], makeQuote({ total_amount: 60 }), null).required).toBe(false)
    expect(requiresPriceConsent([cartItem], makeQuote(), null, true).required).toBe(true)
  })

  it("does not ask again when the new server total is already the accepted total", () => {
    const quote = makeQuote({ fee_amount: 10, total_amount: 50 })
    expect(requiresPriceConsent([cartItem], quote, 50).required).toBe(false)
  })
})
