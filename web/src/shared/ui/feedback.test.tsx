import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { QueryGate } from "./QueryGate"
import { FormAlert, SubmitButton } from "./feedback"

describe("shared feedback components", () => {
  it("disables the submit button and exposes its loading state while busy", () => {
    render(<SubmitButton loading>حفظ</SubmitButton>)

    expect(screen.getByRole("button", { name: "حفظ" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "حفظ" })).toHaveAttribute("aria-busy", "true")
  })

  it("renders a general form error as an accessible alert", () => {
    render(<FormAlert>تعذّر الحفظ</FormAlert>)

    expect(screen.getByRole("alert")).toHaveTextContent("تعذّر الحفظ")
  })

  it("shows loading content instead of rendering gated content while a query is pending", () => {
    render(
      <QueryGate
        queries={[{ isPending: true, isError: false, refetch: vi.fn() }]}
        skeleton={<p>جارٍ التحميل</p>}
      >
        {() => <p>المحتوى</p>}
      </QueryGate>,
    )

    expect(screen.getByText("جارٍ التحميل")).toBeInTheDocument()
    expect(screen.queryByText("المحتوى")).not.toBeInTheDocument()
  })

  it("shows a retry action for an initial query error and invokes refetch", async () => {
    const user = userEvent.setup()
    const refetch = vi.fn()
    render(
      <QueryGate queries={[{ isPending: false, isError: true, refetch }]}>
        {() => <p>المحتوى</p>}
      </QueryGate>,
    )

    await user.click(screen.getByRole("button", { name: "إعادة المحاولة" }))

    expect(screen.getByRole("alert")).toHaveTextContent("تعذّر تحميل البيانات.")
    expect(refetch).toHaveBeenCalledOnce()
  })

  it("keeps cached query data visible when a background refetch has failed", () => {
    render(
      <QueryGate queries={[{ isPending: false, isError: true, data: { items: [] }, refetch: vi.fn() }]}>
        {() => <p>المحتوى المحفوظ</p>}
      </QueryGate>,
    )

    expect(screen.getByText("المحتوى المحفوظ")).toBeInTheDocument()
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  })
})
