/**
 * @component GrandmaFormDialog
 * @feature grandmas
 * @purpose Add / edit a grandma: name, status (add only), picture URL, bio, story, admin phone and order hours.
 * @props grandma (null = add), canChangeStatus, onClose.
 * @rules - Checked by grandmaInputSchema (react-hook-form + zodResolver via useZodForm); on edit only changed
 *          fields are sent (the API leaves omitted fields unchanged).
 * @uses FormDialog, TextField, TextareaField, SelectField, GrandmaPhoto, useZodForm, useSaveGrandma
 * @used-by GrandmasPage
 */
import { useState } from "react"
import { z } from "zod"

import { GrandmaPhoto } from "@/features/grandmas/components/GrandmaIdentity"
import { parseGrandmaStatus, useSaveGrandma } from "@/features/grandmas/hooks/useGrandmas"
import { grandmasLabels as L, grandmaStatusOptions } from "@/features/grandmas/labels"
import type { Grandma, GrandmaInput } from "@/features/grandmas/types/grandma.types"
import { grandmaInputSchema } from "@/features/grandmas/validation/grandma.schema"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { TextareaField } from "@/shared/components/form-fields/TextareaField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { useZodForm } from "@/shared/lib/forms/use-zod-form"

type FormValues = Required<GrandmaInput>

function initialValues(grandma: Grandma | null): FormValues {
  return {
    name: grandma?.name ?? "",
    status: grandma?.status ?? "pending",
    image_url: grandma?.image_url ?? "",
    bio: grandma?.bio ?? "",
    story: grandma?.story ?? "",
    admin_phone: grandma?.admin_phone ?? "",
    // PostgreSQL time values can include seconds in the read response.
    order_hours_from: grandma?.order_hours_from?.slice(0, 5) ?? "",
    order_hours_to: grandma?.order_hours_to?.slice(0, 5) ?? "",
  }
}

/**
 * grandmaInputSchema on the fields that changed: the API leaves omitted fields unchanged, and empty strings can
 * clear bio and story.
 */
function grandmaFormSchema(initial: FormValues) {
  const optional = ["image_url", "bio", "story", "admin_phone", "order_hours_from", "order_hours_to"] as const
  return z
    .custom<FormValues>((value) => typeof value === "object" && value !== null)
    .transform((values) => {
      const input: z.input<typeof grandmaInputSchema> = { name: values.name, status: values.status }
      for (const field of optional) {
        const value = values[field].trim()
        if (value !== initial[field].trim()) input[field] = value
      }
      return input
    })
    .pipe(grandmaInputSchema)
}

export function GrandmaFormDialog({
  grandma,
  canChangeStatus,
  onClose,
}: {
  grandma: Grandma | null
  canChangeStatus: boolean
  onClose: () => void
}) {
  const [initial] = useState(() => initialValues(grandma))
  const [schema] = useState(() => grandmaFormSchema(initial))
  const { values, set: setField, error, parse } = useZodForm(schema, initial)
  const [previewUrl, setPreviewUrl] = useState(initial.image_url)
  const save = useSaveGrandma(grandma?.id ?? null)

  async function submit() {
    const result = await parse()
    if (!result.ok) return false
    await save.run(result.data)
  }

  return (
    <FormDialog title={grandma ? L.edit : L.add} description={L.description} onClose={onClose} onSubmit={submit} wide>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={L.name}
          apiField="name"
          required
          value={values.name}
          error={error("name")}
          onChange={(event) => setField("name", event.target.value)}
        />
        <SelectField
          label={L.status}
          apiField="status"
          required
          options={grandmaStatusOptions}
          value={values.status}
          disabled={grandma !== null || save.isPending}
          description={grandma && canChangeStatus ? L.editStatusHint : undefined}
          error={error("status")}
          onValueChange={(value) => {
            const status = parseGrandmaStatus(value)
            if (status) setField("status", status)
          }}
        />
      </div>

      <div className="flex items-start gap-3">
        <GrandmaPhoto url={previewUrl} large />
        <div className="min-w-0 flex-1">
          <TextField
            label={L.image}
            apiField="image_url"
            description={L.imageHint}
            dir="ltr"
            inputMode="url"
            value={values.image_url}
            error={error("image_url")}
            onChange={(event) => setField("image_url", event.target.value)}
            onBlur={(event) => setPreviewUrl(event.target.value.trim())}
          />
        </div>
      </div>

      <TextareaField
        label={L.bio}
        apiField="bio"
        rows={2}
        value={values.bio}
        error={error("bio")}
        onChange={(event) => setField("bio", event.target.value)}
      />
      <TextareaField
        label={L.story}
        apiField="story"
        rows={3}
        value={values.story}
        error={error("story")}
        onChange={(event) => setField("story", event.target.value)}
      />
      <TextField
        label={L.phone}
        apiField="admin_phone"
        type="tel"
        dir="ltr"
        value={values.admin_phone}
        error={error("admin_phone")}
        onChange={(event) => setField("admin_phone", event.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={L.from}
          apiField="order_hours_from"
          type="time"
          dir="ltr"
          value={values.order_hours_from}
          error={error("order_hours_from")}
          onChange={(event) => setField("order_hours_from", event.target.value)}
        />
        <TextField
          label={L.to}
          apiField="order_hours_to"
          type="time"
          dir="ltr"
          value={values.order_hours_to}
          error={error("order_hours_to")}
          onChange={(event) => setField("order_hours_to", event.target.value)}
        />
      </div>
    </FormDialog>
  )
}
