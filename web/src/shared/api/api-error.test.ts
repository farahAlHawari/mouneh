import { AxiosError, AxiosHeaders, type AxiosResponse, type InternalAxiosRequestConfig } from "axios"
import { describe, expect, it } from "vitest"
import type { ErrorResponse } from "@/shared/types/api"
import { ApiError, toApiError } from "./api-error"

function makeAxiosError(
  status: number,
  data: unknown,
  headers: Record<string, string> = {},
): AxiosError<unknown> {
  const config: InternalAxiosRequestConfig = {
    url: "/unit-test",
    method: "get",
    headers: new AxiosHeaders(),
  }
  const response: AxiosResponse<unknown> = {
    data,
    status,
    statusText: "Error",
    headers: new AxiosHeaders(headers),
    config,
  }
  return new AxiosError("Request failed", undefined, config, undefined, response)
}

function makeEnvelope(status: number, overrides: Partial<ErrorResponse["error"]> = {}) {
  const body: ErrorResponse = {
    error: {
      code: `HTTP_${status}`,
      message: `Server error ${status}`,
      ...overrides,
    },
  }
  return makeAxiosError(status, body)
}

describe("API error normalization", () => {
  it("normalizes network failures and timeouts as connection errors", () => {
    const network = toApiError(new AxiosError("Network Error", "ERR_NETWORK"))
    const timeout = toApiError(new AxiosError("timeout", "ECONNABORTED"))

    expect(network).toMatchObject({ status: 0, code: "NETWORK_ERROR" })
    expect(network.message).toContain("الاتصال")
    expect(timeout).toMatchObject({ status: 0, code: "NETWORK_ERROR" })
  })

  it.each([400, 401, 403, 404, 409, 422, 429, 500, 502, 503])(
    "preserves the server error envelope for HTTP %i",
    (status) => {
      const error = toApiError(makeEnvelope(status))

      expect(error).toMatchObject({
        status,
        code: `HTTP_${status}`,
        message: `Server error ${status}`,
      })
      expect(error.isValidation).toBe(status === 422)
      expect(error.isConflict).toBe(status === 409)
      expect(error.isUnauthorized).toBe(status === 401)
      expect(error.isRateLimited).toBe(status === 429)
    },
  )

  it("extracts only the first message for each validation field", () => {
    const error = toApiError(makeEnvelope(422, {
      details: [
        { field: "phone", code: "INVALID", message: "first" },
        { field: "phone", code: "REQUIRED", message: "second" },
        { code: "GENERAL", message: "general" },
      ],
    }))

    expect(error.fieldErrors).toEqual({ phone: "first" })
  })

  it("preserves request IDs, response bodies, and numeric retry-after headers", () => {
    const body: ErrorResponse = {
      error: {
        code: "RATE_LIMITED",
        message: "Slow down",
        request_id: "req-1",
      },
    }
    const error = toApiError(makeAxiosError(429, body, { "retry-after": "30" }))

    expect(error.requestId).toBe("req-1")
    expect(error.retryAfterSeconds).toBe(30)
    expect(error.body).toBe(body)
    expect(toApiError(makeAxiosError(429, body, { "retry-after-auth": "12" })).retryAfterSeconds).toBe(12)
    expect(toApiError(makeAxiosError(429, body, { "retry-after": "0" })).retryAfterSeconds).toBeUndefined()
  })

  it("uses the Arabic fallback when the envelope message is empty or the body is unexpected", () => {
    const emptyMessage = toApiError(makeEnvelope(400, { message: "" }))
    const unexpected = toApiError(makeAxiosError(404, { error: { code: 4 } }))
    const emptyBody = toApiError(makeAxiosError(404, null))

    expect(emptyMessage.message).toBe("حدث خطأ غير متوقع. حاول مرة أخرى.")
    expect(unexpected).toMatchObject({ status: 404, code: "HTTP_404" })
    expect(unexpected.message).toBe("حدث خطأ غير متوقع. حاول مرة أخرى.")
    expect(emptyBody).toMatchObject({ status: 404, code: "HTTP_404" })
  })

  it("returns an existing ApiError unchanged and normalizes non-Axios errors", () => {
    const original = new ApiError({ status: 409, code: "CONFLICT", message: "Conflict" })
    const unknown = toApiError(new Error("not axios"))

    expect(toApiError(original)).toBe(original)
    expect(unknown).toMatchObject({ status: 0, code: "UNKNOWN" })
    expect(unknown.message).toBe("حدث خطأ غير متوقع. حاول مرة أخرى.")
  })
})
