import { describe, expect, it } from "vitest"
import type { Product } from "@/shared/types/api"
import type { Cart, CartItem } from "./cart-types"
import {
  canMerge,
  checkAdd,
  getScheduling,
  getSubtotal,
  maxQuantity,
  mergeCarts,
  toCartItem,
} from "./cart-rules"

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "product-1",
    grandma: { id: "grandma-1", name: "أمينة" },
    category: { id: "category-1", name: "مونة", status: "active" },
    name: "مربى المشمش",
    price: 100,
    sale_unit: "مرطبان",
    status: "active",
    fulfillment_type: "ready",
    lead_time_days: null,
    stock: 5,
    allow_scheduling: true,
    channels: { regular: true, shipping: true, event: true },
    availability: "available",
    images: [{ id: "image-1", image_url: "https://example.test/image.webp" }],
    is_box: false,
    ...overrides,
  }
}

function makeItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    productId: "product-1",
    name: "مربى المشمش",
    imageUrl: null,
    unitPrice: 100,
    saleUnit: "مرطبان",
    grandma: { id: "grandma-1", name: "أمينة" },
    isBox: false,
    fulfillmentType: "ready",
    allowScheduling: true,
    leadTimeDays: null,
    quantity: 1,
    ...overrides,
  }
}

function makeCart(orderType: Cart["orderType"] = null, items: CartItem[] = []): Cart {
  return { orderType, items }
}

describe("cart rules", () => {
  it("copies product data into a cart item and normalizes numeric IDs", () => {
    const item = toCartItem(makeProduct({
      id: "product-12",
      grandma: { id: "grandma-7", name: "أمينة" },
      is_box: true,
    }), 1.5)

    expect(item).toMatchObject({
      productId: "product-12",
      grandma: { id: "grandma-7", name: "أمينة" },
      imageUrl: "https://example.test/image.webp",
      isBox: true,
      quantity: 1.5,
    })
    expect(toCartItem(makeProduct({ images: [] }), 1).imageUrl).toBeNull()
  })

  it("derives the maximum quantity from stock and fulfillment availability", () => {
    expect(maxQuantity(makeProduct({ stock: 3 }))).toBe(3)
    expect(maxQuantity(makeProduct({ stock: null }))).toBeNull()
    expect(maxQuantity(makeProduct({ fulfillment_type: "made_to_order", stock: 0 }))).toBeNull()
    expect(maxQuantity(makeProduct({ availability: "unavailable" }))).toBe(0)
    expect(maxQuantity(makeProduct({ status: "hidden" }))).toBe(0)
  })

  it("allows products for enabled channels and decimal quantities within stock", () => {
    expect(checkAdd(makeCart(), makeProduct(), "regular")).toEqual({ status: "ok" })
    expect(checkAdd(makeCart(), makeProduct({ stock: 2 }), "regular", 1.5)).toEqual({ status: "ok" })
    expect(checkAdd(makeCart(), makeProduct({ is_box: true }), "shipping")).toEqual({ status: "ok" })
  })

  it("rejects unavailable products, disabled channels, and quantities beyond stock", () => {
    expect(checkAdd(makeCart(), makeProduct({ availability: "unavailable" }), "regular"))
      .toEqual({ status: "ineligible", reason: "unavailable" })
    expect(checkAdd(makeCart(), makeProduct({ status: "draft" }), "regular"))
      .toEqual({ status: "ineligible", reason: "unavailable" })
    expect(checkAdd(makeCart(), makeProduct({ channels: { regular: false, shipping: true, event: true } }), "regular"))
      .toEqual({ status: "ineligible", reason: "channel" })
    expect(checkAdd(makeCart(), makeProduct({ stock: 2 }), "regular", 2.5))
      .toEqual({ status: "ineligible", reason: "stock" })
  })

  it("keeps an existing cart to one order type and one grandma", () => {
    const existing = makeItem()
    expect(checkAdd(makeCart("regular", [existing]), makeProduct(), "shipping"))
      .toEqual({ status: "conflict", reason: "order_type" })
    expect(checkAdd(
      makeCart("regular", [existing]),
      makeProduct({ grandma: { id: "grandma-2", name: "سلمى" } }),
      "regular",
    )).toEqual({ status: "conflict", reason: "grandma" })
  })

  it("prevents a non-schedulable ready item from mixing with made-to-order products", () => {
    const fixedReadyItem = makeItem({ allowScheduling: false })
    const madeToOrder = makeProduct({ fulfillment_type: "made_to_order", availability: "made_to_order" })

    expect(checkAdd(makeCart("regular", [fixedReadyItem]), madeToOrder, "regular"))
      .toEqual({ status: "conflict", reason: "scheduling" })
    expect(checkAdd(
      makeCart("regular", [makeItem({ fulfillmentType: "made_to_order" })]),
      makeProduct({ allow_scheduling: false }),
      "regular",
    )).toEqual({ status: "conflict", reason: "scheduling" })
  })

  it("counts an existing product quantity before allowing another addition", () => {
    const current = makeItem({ quantity: 2.5 })
    expect(checkAdd(makeCart("regular", [current]), makeProduct({ stock: 4 }), "regular", 1))
      .toEqual({ status: "ok" })
    expect(checkAdd(makeCart("regular", [current]), makeProduct({ stock: 4 }), "regular", 1.6))
      .toEqual({ status: "ineligible", reason: "stock" })
    expect(checkAdd(makeCart("regular", [current]), makeProduct({ id: "product-2" }), "regular"))
      .toEqual({ status: "ok" })
    expect(checkAdd(
      makeCart("regular", [makeItem({ fulfillmentType: "made_to_order" })]),
      makeProduct({ fulfillment_type: "made_to_order", availability: "made_to_order" }),
      "regular",
      100,
    )).toEqual({ status: "ok" })
  })

  it("merges only compatible non-empty carts and permits an empty side", () => {
    const regular = makeCart("regular", [makeItem()])
    expect(canMerge(makeCart(), regular)).toBe(true)
    expect(canMerge(regular, makeCart("regular", [makeItem({ productId: "product-2" })]))).toBe(true)
    expect(canMerge(regular, makeCart("shipping", [makeItem()]))).toBe(false)
    expect(canMerge(regular, makeCart("regular", [makeItem({ grandma: { id: "other", name: "سلمى" } })]))).toBe(false)
    expect(canMerge(
      makeCart("regular", [makeItem({ allowScheduling: false })]),
      makeCart("regular", [makeItem({ fulfillmentType: "made_to_order" })]),
    )).toBe(false)
  })

  it("merges matching product quantities without mutating either input cart", () => {
    const firstItem = makeItem({ quantity: 2 })
    const secondItem = makeItem({ quantity: 1.5 })
    const base = makeCart("regular", [firstItem])
    const extra = makeCart("regular", [secondItem, makeItem({ productId: "product-2", name: "زيتون" })])

    const merged = mergeCarts(base, extra)

    expect(merged.items.map(({ productId, quantity }) => [productId, quantity]))
      .toEqual([["product-1", 3.5], ["product-2", 1]])
    expect(firstItem.quantity).toBe(2)
    expect(secondItem.quantity).toBe(1.5)
    expect(mergeCarts(makeCart(), makeCart("shipping", [secondItem])).orderType).toBe("shipping")
  })

  it("derives scheduling state from empty, made-to-order, and schedulable ready items", () => {
    expect(getScheduling([])).toBe("unavailable")
    expect(getScheduling([makeItem({ fulfillmentType: "made_to_order" })])).toBe("required")
    expect(getScheduling([makeItem(), makeItem({ productId: "product-2" })])).toBe("optional")
    expect(getScheduling([makeItem({ allowScheduling: false })])).toBe("unavailable")
  })

  it("calculates only the local display subtotal and returns zero for an empty cart", () => {
    expect(getSubtotal([
      makeItem({ unitPrice: 12, quantity: 1.5 }),
      makeItem({ productId: "product-2", unitPrice: 20, quantity: 2 }),
    ])).toBe(58)
    expect(getSubtotal([])).toBe(0)
  })
})
