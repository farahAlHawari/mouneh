import { describe, expect, it } from "vitest"

import { actionVerb, entityTypeLabel } from "@/features/admins/activity-log/activity-log"

describe("activity log labels", () => {
  it("entity types in Arabic, unknown ones as they are", () => {
    expect(entityTypeLabel("order")).toBe("طلب")
    expect(entityTypeLabel("coupon")).toBe("coupon")
    expect(entityTypeLabel(null)).toBeNull()
  })
  it("the verb comes from the last part of the action", () => {
    expect(actionVerb("product.create")).toEqual({ label: "إضافة", tone: "add" })
    expect(actionVerb("order.status.update")?.tone).toBe("edit")
    expect(actionVerb("admin.delete")?.tone).toBe("remove")
    expect(actionVerb("order.approve")).toBeNull()
  })
})
