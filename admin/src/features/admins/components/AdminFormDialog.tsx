/**
 * @component AdminFormDialog
 * @feature admins
 * @purpose Add an admin (first / last name, phone, initial password + confirmation, permissions)
 *          or edit an existing admin's name / phone, with an optional password reset.
 * @props admin (null = create), onClose.
 * @data POST /super-admin/admins (permission_ids from the catalogue) or PATCH /super-admin/admins/{id}.
 * @rules - Validates the Swagger limits (validateAdminForm, through react-hook-form + zodResolver via useZodForm);
 *          the Backend validates for real.
 *        - Passwords are sent once and never shown again. The account is created active.
 *        - Permission changes for existing admins use EditPermissionsDialog.
 * @uses FormDialog, TextField, PermissionPicker, usePermissionCatalog, useSaveAdmin, useZodForm
 * @used-by AdminsPage
 */
import { PERMISSION_CATALOG } from "@/app/config/permission-catalog"
import { usePermissionCatalog, useSaveAdmin } from "@/features/admins/hooks/useAdmins"
import { adminsLabels as L } from "@/features/admins/labels"
import type { Admin, AdminFormValues } from "@/features/admins/types/admin.types"
import { validateAdminForm } from "@/features/admins/validation/admin.schema"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { TextField } from "@/shared/components/form-fields/TextField"
import { PermissionPicker } from "@/shared/components/permission-picker/PermissionPicker"
import { ApiError } from "@/shared/lib/api/api-error"
import { useZodForm, validatorSchema } from "@/shared/lib/forms/use-zod-form"

const f = L.form

type AdminDialogValues = AdminFormValues & { confirmPassword: string; permissions: string[] }

const adminDialogSchema = (mode: "create" | "edit") =>
  validatorSchema<AdminDialogValues>((v) => validateAdminForm({ ...v, permissionCount: v.permissions.length }, mode))

export function AdminFormDialog({ admin, onClose }: { admin: Admin | null; onClose: () => void }) {
  const isCreate = admin === null
  const catalog = usePermissionCatalog()
  const save = useSaveAdmin()
  const { values, set, error, valid } = useZodForm(adminDialogSchema(isCreate ? "create" : "edit"), {
    first_name: admin?.first_name ?? "",
    last_name: admin?.last_name ?? "",
    phone: admin?.phone ?? "",
    password: "",
    confirmPassword: "",
    permissions: [],
  })

  const text = (field: "first_name" | "last_name" | "phone" | "password" | "confirmPassword") =>
    (event: { target: { value: string } }) => set(field, event.target.value)

  async function handleSubmit() {
    if (!(await valid())) return false

    const identity = {
      first_name: values.first_name.trim(),
      last_name: values.last_name.trim(),
      phone: values.phone.trim(),
    }
    if (admin === null) {
      const permissionIds = catalog.toIds(values.permissions)
      if (!permissionIds) throw new ApiError("unknown", { message: catalog.error ? f.catalogueError : f.catalogueMismatch })
      await save.run({ id: null, body: { ...identity, password: values.password, permission_ids: permissionIds } })
    } else {
      await save.run({ id: admin.id, body: values.password ? { ...identity, password: values.password } : identity })
    }
  }

  return (
    <FormDialog
      wide={isCreate}
      title={isCreate ? f.createTitle : f.editTitle}
      description={isCreate ? f.createDescription : undefined}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitDisabled={isCreate && catalog.isLoading}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={f.firstName} apiField="first_name" required maxLength={100} autoComplete="off" value={values.first_name} error={error("first_name")} onChange={text("first_name")} />
        <TextField label={f.lastName} apiField="last_name" required maxLength={100} autoComplete="off" value={values.last_name} error={error("last_name")} onChange={text("last_name")} />
        <TextField
          label={f.phone}
          apiField="phone"
          description={f.phoneHint}
          required
          type="tel"
          dir="ltr"
          maxLength={20}
          autoComplete="off"
          value={values.phone}
          error={error("phone")}
          onChange={text("phone")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={isCreate ? f.password : f.newPassword}
          apiField="password"
          description={isCreate ? f.passwordHint : f.newPasswordHint}
          required={isCreate}
          type="password"
          dir="ltr"
          maxLength={128}
          autoComplete="new-password"
          value={values.password}
          error={error("password")}
          onChange={text("password")}
        />
        <TextField
          label={f.confirmPassword}
          required={isCreate || values.password.length > 0}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          value={values.confirmPassword}
          error={error("confirmPassword")}
          onChange={text("confirmPassword")}
        />
      </div>
      {isCreate && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">
            {f.permissions} <span className="text-destructive">*</span>
          </span>
          <PermissionPicker catalog={PERMISSION_CATALOG} value={values.permissions} onChange={(next) => set("permissions", next)} />
          {error("permissions") && (
            <p role="alert" className="text-sm text-destructive">
              {error("permissions")}
            </p>
          )}
          {catalog.error && (
            <p role="alert" className="text-sm text-destructive">
              {f.catalogueError} {catalog.error.message}
            </p>
          )}
        </div>
      )}
    </FormDialog>
  )
}
