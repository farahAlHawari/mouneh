/**
 * @component EditPermissionsDialog
 * @feature admins
 * @purpose Replace an admin's permissions (the 24-key matrix grouped in 7 sections).
 * @props admin, onClose.
 * @data PUT /super-admin/admins/{id}/permissions with permission_ids from the catalogue.
 * @rules - Not offered for Super Admin accounts (full access) or for the signed-in admin.
 *        - Full replacement. The picker already adds the view key an edit key needs; the Backend adds it too
 *          (2026-12-05), and the list refetches after saving, so it shows what the server stored.
 *        - At least one permission (Zod through useZodForm / react-hook-form).
 * @uses FormDialog, PermissionPicker, usePermissionCatalog, useReplacePermissions, useZodForm
 * @used-by AdminsPage
 */
import { z } from "zod"

import { PERMISSION_CATALOG } from "@/app/config/permission-catalog"
import { usePermissionCatalog, useReplacePermissions } from "@/features/admins/hooks/useAdmins"
import { adminsLabels as L } from "@/features/admins/labels"
import type { Admin } from "@/features/admins/types/admin.types"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { PermissionPicker } from "@/shared/components/permission-picker/PermissionPicker"
import { ApiError } from "@/shared/lib/api/api-error"
import { useZodForm } from "@/shared/lib/forms/use-zod-form"

const permissionsSchema = z.object({ permissions: z.array(z.string()).min(1, { error: L.form.permissionsRequired }) })

export function EditPermissionsDialog({ admin, onClose }: { admin: Admin; onClose: () => void }) {
  const catalog = usePermissionCatalog()
  const replace = useReplacePermissions(admin.id)
  const { values, set, error, valid } = useZodForm(permissionsSchema, { permissions: admin.permissions })

  return (
    <FormDialog
      wide
      title={L.permissionsDialog.title(admin.name)}
      description={L.permissionsDialog.description}
      onClose={onClose}
      submitDisabled={catalog.isLoading}
      onSubmit={async () => {
        if (!(await valid())) return false
        const ids = catalog.toIds(values.permissions)
        if (!ids) throw new ApiError("unknown", { message: catalog.error ? L.form.catalogueError : L.form.catalogueMismatch })
        await replace.run(ids)
      }}
    >
      <PermissionPicker
        catalog={PERMISSION_CATALOG}
        value={values.permissions}
        onChange={(next) => set("permissions", next)}
      />
      {(error("permissions") || catalog.error) && (
        <p role="alert" className="text-sm text-destructive">
          {error("permissions") ?? `${L.form.catalogueError} ${catalog.error?.message ?? ""}`}
        </p>
      )}
    </FormDialog>
  )
}
