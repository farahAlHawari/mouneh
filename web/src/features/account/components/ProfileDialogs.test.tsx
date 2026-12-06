import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { User } from "@/shared/types/api"
import { describe, expect, it, vi } from "vitest"
import { EditProfileDialog, PasswordDialog } from "./ProfileDialogs"

const user: User = {
  id: "customer-1",
  role: "customer",
  first_name: "Farah",
  last_name: "Hawari",
  phone: "+963991234567",
  status: "active",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
}

describe("account profile dialogs", () => {
  it("shows field errors for blank profile names without submitting", async () => {
    const userEventSession = userEvent.setup()
    const onSaved = vi.fn()
    render(
      <EditProfileDialog
        open
        onClose={vi.fn()}
        onSaved={onSaved}
        user={user}
      />,
    )

    await userEventSession.clear(screen.getByRole("textbox", { name: "الاسم الأول" }))
    await userEventSession.clear(screen.getByRole("textbox", { name: "الكنية" }))
    await userEventSession.click(screen.getByRole("button", { name: "حفظ" }))

    expect(screen.getAllByText("هذا الحقل مطلوب.")).toHaveLength(2)
    expect(onSaved).not.toHaveBeenCalled()
  })

  it("shows the conditional password-confirmation error before any API submission", async () => {
    const userEventSession = userEvent.setup()
    const onSaved = vi.fn()
    render(<PasswordDialog open onClose={vi.fn()} onSaved={onSaved} />)

    await userEventSession.type(screen.getByLabelText("كلمة المرور الحالية"), "old-password")
    await userEventSession.type(screen.getByLabelText("كلمة المرور الجديدة"), "new-password-123")
    await userEventSession.type(screen.getByLabelText("تأكيد كلمة المرور"), "different-password-123")
    await userEventSession.click(screen.getByRole("button", { name: "حفظ" }))

    expect(screen.getByText("كلمتا المرور غير متطابقتين.")).toBeInTheDocument()
    expect(onSaved).not.toHaveBeenCalled()
  })
})
