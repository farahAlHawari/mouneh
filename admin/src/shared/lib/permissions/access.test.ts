import { describe, expect, it } from "vitest"

import { IMPLIED_VIEW_PERMISSION, PERMISSIONS } from "@/app/config/permissions-config"
import { getSidebarItem, sidebarItems } from "@/app/config/sidebar-config"
import { can, canAny, filterByAccess, meetsRequirement } from "@/shared/lib/permissions/access"

const admin = { isSuperAdmin: false, permissions: [PERMISSIONS.ordersView] }
const superAdmin = { isSuperAdmin: true, permissions: [] }

describe("access", () => {
  it("can: nobody without a session, super admin always, admin by key", () => {
    expect(can(null, PERMISSIONS.ordersView)).toBe(false)
    expect(can(superAdmin, PERMISSIONS.productsView)).toBe(true)
    expect(can(admin, PERMISSIONS.ordersView)).toBe(true)
    expect(can(admin, PERMISSIONS.productsView)).toBe(false)
  })
  it("canAny", () => {
    expect(canAny(admin, [PERMISSIONS.productsView, PERMISSIONS.ordersView])).toBe(true)
    expect(canAny(admin, [])).toBe(false)
  })
  it("meetsRequirement: super_admin visibility, single key, any-of list, open item", () => {
    expect(meetsRequirement(admin, { visibility: "super_admin" })).toBe(false)
    expect(meetsRequirement(superAdmin, { visibility: "super_admin" })).toBe(true)
    expect(meetsRequirement(admin, { requiredPermission: PERMISSIONS.ordersView })).toBe(true)
    expect(meetsRequirement(admin, { requiredPermission: [PERMISSIONS.productsView, PERMISSIONS.ordersView] })).toBe(true)
    expect(meetsRequirement(admin, {})).toBe(true)
    expect(meetsRequirement(null, {})).toBe(false)
  })
  it("filterByAccess hides super-admin and unauthorised sidebar items", () => {
    const visible = filterByAccess(sidebarItems, admin)
    expect(visible.every((item) => item.visibility !== "super_admin")).toBe(true)
    expect(filterByAccess(sidebarItems, superAdmin)).toHaveLength(sidebarItems.length)
  })
})

describe("permissions config", () => {
  it("every implied view key is a known permission", () => {
    const known = new Set<string>(Object.values(PERMISSIONS))
    for (const [edit, view] of Object.entries(IMPLIED_VIEW_PERMISSION)) {
      expect(known.has(edit)).toBe(true)
      expect(known.has(view)).toBe(true)
    }
  })
  it("getSidebarItem finds registered routes and throws on unknown ones", () => {
    const first = sidebarItems[0]
    expect(getSidebarItem(first.route)).toBe(first)
    expect(() => getSidebarItem("/admin/nope")).toThrow()
  })
})
