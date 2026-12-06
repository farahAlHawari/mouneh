import { describe, expect, it } from "vitest"

import { isHttpUrl } from "@/shared/lib/url/http-url"
import { parseBool, parseDate, parseId, parseOneOf, parsePage, parseText } from "@/shared/lib/url/param-parsers"

describe("URL param parsers", () => {
  it("parseOneOf keeps only allowed values", () => {
    const parse = parseOneOf(["a", "b"] as const)
    expect(parse("a")).toBe("a")
    expect(parse("c")).toBeUndefined()
  })
  it("parseBool reads only true / false", () => {
    expect(parseBool("true")).toBe(true)
    expect(parseBool("false")).toBe(false)
    expect(parseBool("1")).toBeUndefined()
  })
  it("parseId accepts positive int32 ids only", () => {
    expect(parseId("42")).toBe("42")
    expect(parseId("0")).toBeUndefined()
    expect(parseId("012")).toBeUndefined()
    expect(parseId("2147483648")).toBeUndefined()
    expect(parseId("abc")).toBeUndefined()
  })
  it("parseText trims, caps at 100 and drops empty", () => {
    expect(parseText("  hi ")).toBe("hi")
    expect(parseText("   ")).toBeUndefined()
    expect(parseText("x".repeat(150))).toHaveLength(100)
  })
  it("parseDate accepts real calendar days only", () => {
    expect(parseDate("2026-12-06")).toBe("2026-12-06")
    expect(parseDate("2026-02-30")).toBeUndefined()
    expect(parseDate("6/12/2026")).toBeUndefined()
  })
  it("parsePage accepts 1 and up", () => {
    expect(parsePage("3")).toBe(3)
    expect(parsePage("0")).toBeUndefined()
    expect(parsePage("-1")).toBeUndefined()
    expect(parsePage("1.5")).toBeUndefined()
  })
  it("isHttpUrl accepts http(s) links only", () => {
    expect(isHttpUrl("https://example.com/a.png")).toBe(true)
    expect(isHttpUrl("ftp://example.com")).toBe(false)
    expect(isHttpUrl("javascript:alert(1)")).toBe(false)
    expect(isHttpUrl("not a url")).toBe(false)
  })
})
