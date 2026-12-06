/**
 * @module box-form
 * @feature boxes
 * @purpose The box form values (strings while typing), their zod schema, and the conversion to / from the API.
 * @rules - Mirrors the Swagger rules; the Backend still enforces them (422 / 409): made_to_order ⇒ lead time ≥ 1,
 *          scheduling on, no stock; ready ⇒ stock required; price with at most two decimals.
 *        - Error paths are the field names (grandma_id, …, items), read by BoxFormDialog through react-hook-form.
 * @used-by BoxFormDialog, BoxContentsSection
 */
import { z } from "zod"

import { boxesLabels } from "@/features/boxes/labels"
import type { Box, BoxContentItem, ProductInput } from "@/features/boxes/types/box.types"

const E = boxesLabels.form.errors

export type BoxFormValues = Omit<Box, "id" | "images" | "price" | "lead_time_days" | "stock" | "items"> & {
  price: string
  lead_time_days: string
  stock: string
  items: (Omit<BoxContentItem, "quantity"> & { quantity: string })[]
}

export type BoxFormItem = BoxFormValues["items"][number]

export const EMPTY_BOX: BoxFormValues = {
  grandma_id: "",
  category_id: "",
  season_id: null,
  name: "",
  description: "",
  price: "",
  sale_unit: "",
  storage_method: "",
  status: "draft",
  fulfillment_type: "ready",
  lead_time_days: "",
  stock: "",
  allow_scheduling: false,
  channels: { regular: true, shipping: false, event: false },
  voice_message_id: null,
  items: [],
}

export function toBoxFormValues(box: Box): BoxFormValues {
  return {
    ...box,
    price: String(box.price),
    lead_time_days: box.lead_time_days === null ? "" : String(box.lead_time_days),
    stock: box.stock === null ? "" : String(box.stock),
    items: box.items.map((item) => ({ ...item, quantity: String(item.quantity) })),
  }
}

const isMoney = (value: string) => value !== "" && Number(value) >= 0 && Math.abs(Math.round(Number(value) * 100) - Number(value) * 100) < 1e-6

/** Checks the whole form at once (the rules depend on each other), each message under its own field. */
export const boxFormSchema = z.custom<BoxFormValues>((value) => typeof value === "object" && value !== null).superRefine((v, ctx) => {
  const fail = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message })
  if (!v.grandma_id) fail("grandma_id", E.grandma)
  if (!v.category_id) fail("category_id", E.category)
  if (!v.name.trim() || v.name.trim().length > 200) fail("name", E.name)
  if (!isMoney(v.price)) fail("price", E.price)
  if (!v.sale_unit.trim() || v.sale_unit.trim().length > 50) fail("sale_unit", E.saleUnit)
  if (v.fulfillment_type === "made_to_order") {
    const days = Number(v.lead_time_days)
    if (!Number.isInteger(days) || days < 1) fail("lead_time_days", E.leadTime)
  } else if (v.stock === "" || Number(v.stock) < 0) {
    fail("stock", E.stock)
  }
  if (v.items.length === 0) fail("items", E.items)
  else if (v.items.some((item) => (!item.product_id && !item.item_name.trim()) || !(Number(item.quantity) > 0))) fail("items", E.item)
})

export function toBoxInput(v: BoxFormValues): ProductInput {
  const madeToOrder = v.fulfillment_type === "made_to_order"
  return {
    grandma_id: v.grandma_id,
    category_id: v.category_id,
    season_id: v.season_id,
    name: v.name.trim(),
    description: v.description.trim() || null,
    price: Number(v.price),
    sale_unit: v.sale_unit.trim(),
    storage_method: v.storage_method.trim() || null,
    status: v.status,
    fulfillment_type: v.fulfillment_type,
    lead_time_days: madeToOrder ? Number(v.lead_time_days) : v.lead_time_days ? Number(v.lead_time_days) : null,
    stock: madeToOrder ? null : Number(v.stock),
    allow_scheduling: madeToOrder ? true : v.allow_scheduling,
    channels: v.channels,
    box: {
      voice_message_id: v.voice_message_id,
      items: v.items.map((item) =>
        item.product_id
          ? { product_id: item.product_id, quantity: Number(item.quantity) }
          : { item_name: item.item_name.trim(), quantity: Number(item.quantity) }
      ),
    },
  }
}
