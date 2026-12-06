import { today } from "@/shared/lib/format"
import { describe, expect, it } from "vitest"
import {
  cardSchema,
  eventDateSchema,
  eventInfoSchema,
  localGiftSchema,
  shippingDateSchema,
  shippingGiftSchema,
  shippingInfoSchema,
} from "./schemas"

const shippingInfo = {
  shipping_country_id: "country-1",
  shipping_city_id: "city-1",
  recipient_city: "",
  recipient_name: "Recipient",
  recipient_phone: "+441234567890",
  recipient_address: "Street 1",
  address_place: "",
}

const eventInfo = {
  event_type: "wedding",
  guests_count: "1",
  contact_phone: "0991234567",
  city_id: "city-1",
  delivery_zone_id: "zone-1",
  event_address: "Venue",
  address_place: "City",
  special_notes: "",
}

const giftBase = {
  wrapping_type: "كرافت وشريط",
  card_message: "",
  sender_name: "",
  hide_sender: false,
}

describe("checkout validation schemas", () => {
  it("requires API-selected country and shipping city IDs while allowing the display-only recipient city to be empty", () => {
    expect(shippingInfoSchema.safeParse(shippingInfo).success).toBe(true)
    expect(shippingInfoSchema.safeParse({ ...shippingInfo, shipping_country_id: "" }).success).toBe(false)
    expect(shippingInfoSchema.safeParse({ ...shippingInfo, shipping_city_id: "" }).success).toBe(false)
  })

  it("validates shipping recipient fields and their length limits", () => {
    expect(shippingInfoSchema.safeParse({ ...shippingInfo, recipient_phone: "0712345678" }).success).toBe(true)
    expect(shippingInfoSchema.safeParse({ ...shippingInfo, recipient_name: " " }).success).toBe(false)
    expect(shippingInfoSchema.safeParse({ ...shippingInfo, recipient_phone: "12345" }).success).toBe(false)
    expect(shippingInfoSchema.safeParse({ ...shippingInfo, recipient_address: "a".repeat(401) }).success).toBe(false)
    expect(shippingInfoSchema.safeParse({ ...shippingInfo, recipient_address: "a".repeat(400) }).success).toBe(true)
  })

  it("requires a non-past preferred shipping date and limits optional notes", () => {
    expect(shippingDateSchema.safeParse({ preferred_send_date: today(), shipping_notes: "" }).success).toBe(true)
    expect(shippingDateSchema.safeParse({ preferred_send_date: "1900-01-01", shipping_notes: "" }).success).toBe(false)
    expect(shippingDateSchema.safeParse({
      preferred_send_date: today(),
      shipping_notes: "a".repeat(1000),
    }).success).toBe(true)
    expect(shippingDateSchema.safeParse({
      preferred_send_date: today(),
      shipping_notes: "a".repeat(1001),
    }).success).toBe(false)
  })

  it("requires a known event type, positive guest count, contact phone, city, and delivery zone", () => {
    expect(eventInfoSchema.safeParse({ ...eventInfo, guests_count: "999999" }).success).toBe(true)
    for (const guests_count of ["0", "01", "1000000", "1.5", ""]) {
      expect(eventInfoSchema.safeParse({ ...eventInfo, guests_count }).success).toBe(false)
    }
    expect(eventInfoSchema.safeParse({ ...eventInfo, event_type: "unknown" }).success).toBe(false)
    expect(eventInfoSchema.safeParse({ ...eventInfo, city_id: "" }).success).toBe(false)
    expect(eventInfoSchema.safeParse({ ...eventInfo, delivery_zone_id: "" }).success).toBe(false)
    expect(eventInfoSchema.safeParse({ ...eventInfo, contact_phone: "12345" }).success).toBe(false)
  })

  it("enforces event address and note bounds and rejects dates before today", () => {
    expect(eventInfoSchema.safeParse({ ...eventInfo, event_address: "a".repeat(400) }).success).toBe(true)
    expect(eventInfoSchema.safeParse({ ...eventInfo, event_address: "a".repeat(401) }).success).toBe(false)
    expect(eventInfoSchema.safeParse({ ...eventInfo, special_notes: "a".repeat(1001) }).success).toBe(false)
    expect(eventDateSchema.safeParse({ event_date: today(), event_time: "09:30" }).success).toBe(true)
    expect(eventDateSchema.safeParse({ event_date: "1900-01-01", event_time: "09:30" }).success).toBe(false)
    expect(eventDateSchema.safeParse({ event_date: today(), event_time: "9:30" }).success).toBe(false)
  })

  it("requires recipient details for a local gift but permits them to be absent in a shipping gift", () => {
    const localGift = {
      ...giftBase,
      recipient_name: "Recipient",
      recipient_phone: "0991234567",
      recipient_delivery_zone_id: "zone-1",
      recipient_address: "Street",
      address_place: "City",
    }
    expect(localGiftSchema.safeParse(localGift).success).toBe(true)
    expect(localGiftSchema.safeParse({ ...localGift, recipient_delivery_zone_id: "" }).success).toBe(false)

    expect(shippingGiftSchema.safeParse({
      ...giftBase,
      recipient_name: "",
      recipient_phone: "",
      recipient_delivery_zone_id: "",
      recipient_address: "",
      address_place: "",
    }).success).toBe(true)
  })

  it("checks light card-form constraints without applying payment logic", () => {
    const validCard = { holder: "Test User", number: "4111 1111 1111 1111", expiry: "12/30", cvv: "123" }
    expect(cardSchema.safeParse(validCard).success).toBe(true)
    expect(cardSchema.safeParse({ ...validCard, number: "٤١١١ ١١١١ ١١١١ ١١١١" }).success).toBe(true)
    expect(cardSchema.safeParse({ ...validCard, number: "123" }).success).toBe(false)
    expect(cardSchema.safeParse({ ...validCard, holder: " " }).success).toBe(false)
    expect(cardSchema.safeParse({ ...validCard, expiry: "" }).success).toBe(false)
    expect(cardSchema.safeParse({ ...validCard, cvv: "12" }).success).toBe(false)
    expect(cardSchema.safeParse({ ...validCard, cvv: "12345" }).success).toBe(false)
  })
})
