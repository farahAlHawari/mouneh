import { describe, expect, it } from "vitest"

import { taxonomyLabels } from "@/features/taxonomy/labels"
import { categorySchema, seasonSchema } from "@/features/taxonomy/validation/taxonomy.schema"

const S = taxonomyLabels.seasons

describe("taxonomy schemas", () => {
  it("needs a category name", () => {
    expect(categorySchema.safeParse({ name: " ", status: "active", allows_shipping: false }).success).toBe(false)
    expect(categorySchema.safeParse({ name: "مونة", status: "active", allows_shipping: true }).success).toBe(true)
  })

  it("puts an end date before the start under end_date", () => {
    const r = seasonSchema.safeParse({ name: "رمضان", start_date: "2026-03-10", end_date: "2026-03-01" })
    expect(r.error?.issues[0]).toMatchObject({ path: ["end_date"], message: S.endBeforeStart })
  })

  it("requires both dates and allows a one-day season", () => {
    const r = seasonSchema.safeParse({ name: "x", start_date: "", end_date: "" })
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(["start_date", "end_date"])
    expect(seasonSchema.safeParse({ name: "x", start_date: "2026-03-01", end_date: "2026-03-01" }).success).toBe(true)
  })
})
