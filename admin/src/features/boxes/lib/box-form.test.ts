import { describe, expect, it } from "vitest"

import { boxFormSchema, EMPTY_BOX, toBoxFormValues, toBoxInput, type BoxFormValues } from "@/features/boxes/lib/box-form"

const valid: BoxFormValues = {
  ...EMPTY_BOX,
  grandma_id: "1",
  category_id: "2",
  name: " صندوق المونة ",
  price: "1500.50",
  sale_unit: "علبة",
  stock: "3",
  items: [
    { product_id: "7", item_name: "", quantity: "2" },
    { product_id: null, item_name: " مربى ", quantity: "1" },
  ],
}

const paths = (value: BoxFormValues) => {
  const result = boxFormSchema.safeParse(value)
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."))
}

describe("box form", () => {
  it("an empty form lists every missing field", () => {
    expect(paths(EMPTY_BOX)).toEqual(["grandma_id", "category_id", "name", "price", "sale_unit", "stock", "items"])
  })
  it("a complete ready box passes", () => {
    expect(paths(valid)).toEqual([])
  })
  it("price has at most two decimals", () => {
    expect(paths({ ...valid, price: "10.123" })).toEqual(["price"])
  })
  it("made to order needs a lead time of 1+ day and no stock", () => {
    expect(paths({ ...valid, fulfillment_type: "made_to_order", stock: "", lead_time_days: "0" })).toEqual(["lead_time_days"])
    const input = toBoxInput({ ...valid, fulfillment_type: "made_to_order", lead_time_days: "2", allow_scheduling: false })
    expect(input.stock).toBeNull()
    expect(input.allow_scheduling).toBe(true)
    expect(input.lead_time_days).toBe(2)
  })
  it("each item needs a product or a name and a positive quantity", () => {
    expect(paths({ ...valid, items: [{ product_id: null, item_name: " ", quantity: "1" }] })).toEqual(["items"])
    expect(paths({ ...valid, items: [{ product_id: "7", item_name: "", quantity: "0" }] })).toEqual(["items"])
  })
  it("toBoxInput trims texts and sends product items or named items", () => {
    const input = toBoxInput(valid)
    expect(input.name).toBe("صندوق المونة")
    expect(input.price).toBe(1500.5)
    expect(input.description).toBeNull()
    expect(input.box?.items).toEqual([{ product_id: "7", quantity: 2 }, { item_name: "مربى", quantity: 1 }])
  })
  it("toBoxFormValues turns numbers into editable strings", () => {
    const values = toBoxFormValues({ ...toBoxInput(valid), id: "5", images: [], items: [{ product_id: "7", item_name: "", quantity: 2 }], voice_message_id: null } as never)
    expect(values.price).toBe("1500.5")
    expect(values.items[0].quantity).toBe("2")
  })
})
