import { describe, expect, it } from "vitest"
import type { Address, DeliveryZone } from "@/shared/types/api"
import {
  ADDRESS_LABELS,
  addressSchema,
  stripPlace,
  toAddressInput,
  withPlace,
  zoneLabel,
  zoneOf,
} from "./lib"

const addressInput = {
  city_id: "4",
  delivery_zone_id: "8",
  street: "شارع السوق",
  phone: "0991234567",
  access_details: "",
  is_default: false,
}

const zone: DeliveryZone = {
  id: "8",
  name: "وسط المدينة",
  fee: 100,
  is_active: true,
  city_id: "4",
}

function makeAddress(overrides: Partial<Address> = {}): Address {
  return {
    id: "2",
    delivery_zone_id: "8",
    delivery_zone: zone,
    city_id: "4",
    city: "دمشق",
    street: "شارع السوق",
    access_details: "",
    phone: "+963991234567",
    is_default: false,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  }
}

describe("address validation and mapping", () => {
  it("requires city and delivery-zone IDs from the API and accepts a valid address", () => {
    expect(addressSchema.safeParse(addressInput).success).toBe(true)
    expect(addressSchema.safeParse({ ...addressInput, city_id: "" }).success).toBe(false)
    expect(addressSchema.safeParse({ ...addressInput, delivery_zone_id: "" }).success).toBe(false)
  })

  it("validates phone, street and optional access-detail boundaries", () => {
    expect(addressSchema.safeParse({ ...addressInput, phone: "12345" }).success).toBe(false)
    expect(addressSchema.safeParse({ ...addressInput, street: "a".repeat(255) }).success).toBe(true)
    expect(addressSchema.safeParse({ ...addressInput, street: "a".repeat(256) }).success).toBe(false)
    expect(addressSchema.safeParse({ ...addressInput, access_details: "a".repeat(1000) }).success).toBe(true)
    expect(addressSchema.safeParse({ ...addressInput, access_details: "a".repeat(1001) }).success).toBe(false)
  })

  it("preserves API string IDs, selects the requested default state, and omits blank access details", () => {
    expect(toAddressInput(makeAddress({ access_details: null }), true)).toEqual({
      delivery_zone_id: "8",
      city_id: "4",
      street: "شارع السوق",
      phone: "+963991234567",
      access_details: undefined,
      is_default: true,
    })
  })

  it("prefers the loaded zone matching the address ID and otherwise uses its embedded zone", () => {
    const loadedZone = { ...zone, id: "8", name: "منطقة محمّلة" }
    const address = makeAddress()
    expect(zoneOf(address, [loadedZone])).toBe(loadedZone)
    expect(zoneOf(address)).toBe(zone)
  })

  it("formats and strips the fixed place without losing unrelated address text", () => {
    expect(ADDRESS_LABELS.zoneServed("وسط المدينة", "100")).toEqual([
      "منطقة ",
      "وسط المدينة",
      " ضمن مناطق الخدمة · رسوم التوصيل 100.",
    ])
    expect(zoneLabel("دمشق - وسط المدينة (المالكي، أبو رمانة)")).toBe("دمشق - وسط المدينة")
    expect(zoneLabel("دمشق")).toBe("دمشق")
    expect(withPlace("دمشق", "بناء 7")).toBe("دمشق، بناء 7")
    expect(withPlace("دمشق", "")).toBe("دمشق")
    expect(withPlace("", "بناء 7")).toBe("بناء 7")
    expect(stripPlace("دمشق، بناء 7", "دمشق")).toBe("بناء 7")
    expect(stripPlace("دمشق", "دمشق")).toBe("")
    expect(stripPlace("منطقة أخرى، بناء 7", "دمشق")).toBe("منطقة أخرى، بناء 7")
    expect(stripPlace("تفاصيل", "")).toBe("تفاصيل")
  })
})
