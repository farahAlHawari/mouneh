import { describe, expect, it } from "vitest"

import { validateAdminForm } from "@/features/admins/validation/admin.schema"
import { validateLogin } from "@/features/auth/validation/login.schema"

describe("login validation", () => {
  it("accepts 10 digits or + and a country code, ignoring spaces and dashes", () => {
    expect(validateLogin({ phone: "0991 234-567", password: "x" }).data?.phone).toBe("0991234567")
    expect(validateLogin({ phone: "+963991234567", password: "x" }).errors).toEqual({})
  })
  it("one message per field", () => {
    const { data, errors } = validateLogin({ phone: "", password: "" })
    expect(data).toBeNull()
    expect(Object.keys(errors).sort()).toEqual(["password", "phone"])
    expect(validateLogin({ phone: "12345", password: "x" }).errors.phone).toBeTruthy()
  })
})

describe("admin form validation", () => {
  const base = { first_name: "سارة", last_name: "أحمد", phone: "0991234567", password: "secret123", confirmPassword: "secret123", permissionCount: 2 }
  it("a complete new admin passes", () => {
    expect(validateAdminForm(base as never, "create")).toEqual({})
  })
  it("create needs a password and at least one permission", () => {
    const errors = validateAdminForm({ ...base, password: "", confirmPassword: "", permissionCount: 0 } as never, "create")
    expect(errors.password).toBeTruthy()
    expect(errors.permissions).toBeTruthy()
  })
  it("edit may leave the password empty; a typed one must be 8+ and confirmed", () => {
    expect(validateAdminForm({ ...base, password: "", confirmPassword: "" } as never, "edit")).toEqual({})
    const errors = validateAdminForm({ ...base, password: "short", confirmPassword: "other" } as never, "edit")
    expect(errors.password).toBeTruthy()
    expect(errors.confirmPassword).toBeTruthy()
  })
  it("names are required", () => {
    expect(validateAdminForm({ ...base, first_name: " " } as never, "edit").first_name).toBeTruthy()
  })
})
