import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { NotFoundPage } from "./NotFoundPage"

describe("NotFoundPage", () => {
  it("shows Arabic 404 actions", () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole("heading", { name: "الصفحة غير موجودة" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /العودة إلى الرئيسية/ })).toHaveAttribute("href", "/")
    expect(screen.getByRole("link", { name: "تصفح المنتجات" })).toHaveAttribute("href", "/products")
  })
})
