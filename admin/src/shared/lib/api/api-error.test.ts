import { AxiosError, AxiosHeaders, CanceledError } from "axios"
import { describe, expect, it } from "vitest"

import { ApiError, toApiError } from "@/shared/lib/api/api-error"
import { normalizeIds } from "@/shared/lib/api/normalize-ids"

function httpError(status: number, data?: unknown) {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError("fail", "ERR", config, null, { status, data, statusText: "", headers: {}, config })
}

describe("toApiError", () => {
  it("maps HTTP statuses to kinds", () => {
    expect(toApiError(httpError(401)).kind).toBe("unauthorized")
    expect(toApiError(httpError(403)).kind).toBe("forbidden")
    expect(toApiError(httpError(404)).kind).toBe("not_found")
    expect(toApiError(httpError(409)).kind).toBe("conflict")
    expect(toApiError(httpError(413)).kind).toBe("too_large")
    expect(toApiError(httpError(422)).kind).toBe("validation")
    expect(toApiError(httpError(503)).kind).toBe("server")
  })
  it("reads the Backend error body: code, message, first message per field, request id", () => {
    const error = toApiError(
      httpError(422, {
        error: {
          code: "VALIDATION_ERROR",
          message: " الاسم مطلوب ",
          request_id: "r-1",
          details: [
            { field: "name", message: "first" },
            { field: "name", message: "second" },
            { field: "price", message: "price" },
          ],
        },
      })
    )
    expect(error.code).toBe("VALIDATION_ERROR")
    expect(error.message).toBe("الاسم مطلوب")
    expect(error.fieldErrors).toEqual({ name: "first", price: "price" })
    expect(error.requestId).toBe("r-1")
  })
  it("network, timeout, cancel and unknown errors", () => {
    expect(toApiError(new AxiosError("x", "ERR_NETWORK")).kind).toBe("network")
    expect(toApiError(new AxiosError("x", "ECONNABORTED")).kind).toBe("timeout")
    expect(toApiError(new CanceledError()).kind).toBe("unknown")
    expect(toApiError(new Error("boom")).kind).toBe("unknown")
  })
  it("passes an ApiError through and has a default Arabic message", () => {
    const original = new ApiError("forbidden")
    expect(toApiError(original)).toBe(original)
    expect(original.message.length).toBeGreaterThan(0)
  })
})

describe("normalizeIds", () => {
  it("turns numeric id fields into strings, deeply, and leaves other numbers", () => {
    expect(normalizeIds({ id: 1, grandma_id: 2, price: 3, items: [{ product_id: 4, quantity: 5 }] })).toEqual({
      id: "1",
      grandma_id: "2",
      price: 3,
      items: [{ product_id: "4", quantity: 5 }],
    })
  })
  it("keeps non-plain objects and nulls", () => {
    const date = new Date()
    expect(normalizeIds({ id: null, at: date })).toEqual({ id: null, at: date })
  })
})
