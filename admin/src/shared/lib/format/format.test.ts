import { describe, expect, it } from "vitest"

import { displayValue, formatDate, formatDateTime } from "@/shared/lib/format/date"
import { formatAmount } from "@/shared/lib/format/number"
import { normalizeParams } from "@/shared/lib/query/query-keys"

describe("formatters", () => {
  it("formatDate shows a dash for empty or invalid values and Latin digits otherwise", () => {
    expect(formatDate(null)).toBe("—")
    expect(formatDate("not-a-date")).toBe("—")
    expect(formatDate("2026-12-06")).toMatch(/2026/)
    expect(formatDate("2026-12-06")).toMatch(/6/)
  })
  it("formatDateTime keeps the time", () => {
    expect(formatDateTime(undefined)).toBe("—")
    expect(formatDateTime("2026-12-06T10:30:00")).toMatch(/30/)
  })
  it("displayValue", () => {
    expect(displayValue("")).toBe("—")
    expect(displayValue(0)).toBe("0")
  })
  it("formatAmount: up to two decimals, dash when missing", () => {
    expect(formatAmount(null)).toBe("—")
    expect(formatAmount(Number.NaN)).toBe("—")
    expect(formatAmount(1500.5).replace(/[^\d.]/g, "")).toBe("1500.5")
    expect(formatAmount(2.345).replace(/[^\d.]/g, "")).toBe("2.35")
  })
})

describe("normalizeParams", () => {
  it("drops empty and default values and sorts the keys", () => {
    const params = normalizeParams({ search: "", page: 1, status: "pending", limit: 20, b: null }, { page: 1, limit: 20 })
    expect(params).toEqual({ status: "pending" })
    expect(Object.keys(normalizeParams({ z: 1, a: 2 }))).toEqual(["a", "z"])
  })
})
