import { describe, expect, it } from "vitest"

import { validatorSchema } from "@/shared/lib/forms/use-zod-form"

describe("validatorSchema", () => {
  const schema = validatorSchema<{ a: string; b: string }>((v) => ({ a: v.a ? undefined : "need a", b: v.b === "x" ? "no x" : undefined }))

  it("turns each returned message into an issue on that field", () => {
    const r = schema.safeParse({ a: "", b: "x" })
    expect(r.error?.issues.map((i) => [i.path[0], i.message])).toEqual([
      ["a", "need a"],
      ["b", "no x"],
    ])
  })

  it("passes when the validator returns no messages", () => {
    expect(schema.safeParse({ a: "1", b: "2" }).success).toBe(true)
  })
})
