import { describe, expect, it } from "vitest"
import {
  loginSchema,
  newPasswordSchema,
  otpSchema,
  phoneOnlySchema,
  registerSchema,
} from "./schemas"

describe("authentication validation schemas", () => {
  it("accepts a valid local or international login phone and a non-empty password", () => {
    expect(loginSchema.safeParse({ phone: "0991234567", password: "p" }).success).toBe(true)
    expect(loginSchema.safeParse({ phone: "+441234567890", password: "p" }).success).toBe(true)
  })

  it("rejects a missing password and an invalid phone", () => {
    expect(loginSchema.safeParse({ phone: "12345", password: "" }).success).toBe(false)
  })

  it("trims registration names and accepts the 100-character and password boundaries", () => {
    const result = registerSchema.safeParse({
      first_name: ` ${"a".repeat(100)} `,
      last_name: " Farah ",
      phone: "0991234567",
      password: "a".repeat(8),
      accept_terms: true,
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.first_name).toHaveLength(100)
      expect(result.data.last_name).toBe("Farah")
    }

    expect(registerSchema.safeParse({
      first_name: "A",
      last_name: "B",
      phone: "0991234567",
      password: "a".repeat(128),
      accept_terms: true,
    }).success).toBe(true)
  })

  it("rejects blank or overlong names, out-of-range passwords, and unaccepted terms", () => {
    const base = {
      first_name: "Farah",
      last_name: "Hawari",
      phone: "0991234567",
      password: "a".repeat(8),
      accept_terms: true,
    }

    expect(registerSchema.safeParse({ ...base, first_name: " " }).success).toBe(false)
    expect(registerSchema.safeParse({ ...base, last_name: "a".repeat(101) }).success).toBe(false)
    expect(registerSchema.safeParse({ ...base, password: "a".repeat(7) }).success).toBe(false)
    expect(registerSchema.safeParse({ ...base, password: "a".repeat(129) }).success).toBe(false)
    expect(registerSchema.safeParse({ ...base, accept_terms: false }).success).toBe(false)
  })

  it("validates phone-only recovery input", () => {
    expect(phoneOnlySchema.safeParse({ phone: "0991234567" }).success).toBe(true)
    expect(phoneOnlySchema.safeParse({ phone: "" }).success).toBe(false)
    expect(phoneOnlySchema.safeParse({ phone: "not a phone" }).success).toBe(false)
  })

  it("requires exactly six numeric OTP digits", () => {
    expect(otpSchema.safeParse({ code: "012345" }).success).toBe(true)
    for (const code of ["12345", "1234567", "12a456", ""]) {
      expect(otpSchema.safeParse({ code }).success).toBe(false)
    }
  })

  it("enforces the new-password minimum and maximum lengths", () => {
    expect(newPasswordSchema.safeParse({ password: "a".repeat(8) }).success).toBe(true)
    expect(newPasswordSchema.safeParse({ password: "a".repeat(128) }).success).toBe(true)
    expect(newPasswordSchema.safeParse({ password: "a".repeat(7) }).success).toBe(false)
    expect(newPasswordSchema.safeParse({ password: "a".repeat(129) }).success).toBe(false)
  })
})
