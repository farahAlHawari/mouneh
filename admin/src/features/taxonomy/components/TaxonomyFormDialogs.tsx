/**
 * @component CategoryFormDialog, SeasonFormDialog
 * @feature taxonomy
 * @purpose Add / edit forms for a category (name 1–100, active / hidden, allows shipping) and a season
 *          (name 1–100, start date, end date ≥ start).
 * @props item (null = add), onClose.
 * @rules - Client checks mirror the Swagger limits only; uniqueness (409) and field errors (422)
 *          come from the Backend and are shown by FormDialog.
 *        - Season status is not editable (computed from the dates).
 *        - Forms run on react-hook-form + zodResolver (useZodForm, schemas in taxonomy.schema).
 * @uses FormDialog, TextField, SelectField, DateField, useSaveCategory, useSaveSeason, useZodForm
 * @used-by TaxonomyPage
 */
import { useSaveCategory, useSaveSeason } from "@/features/taxonomy/hooks/useTaxonomy"
import { categoryStatusLabels, taxonomyLabels } from "@/features/taxonomy/labels"
import type { Category, CategoryStatus, Season } from "@/features/taxonomy/types/taxonomy.types"
import { categorySchema, seasonSchema } from "@/features/taxonomy/validation/taxonomy.schema"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { DateField } from "@/shared/components/form-fields/DateField"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { SwitchField } from "@/shared/components/form-fields/SwitchField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { useZodForm } from "@/shared/lib/forms/use-zod-form"

const C = taxonomyLabels.categories
const S = taxonomyLabels.seasons

const statusOptions = (Object.keys(categoryStatusLabels) as CategoryStatus[]).map((value) => ({
  value,
  label: categoryStatusLabels[value],
}))

type DialogProps<T> = { item: T | null; onClose: () => void }

export function CategoryFormDialog({ item, onClose }: DialogProps<Category>) {
  const save = useSaveCategory()
  const { values, set, error, valid } = useZodForm(categorySchema, {
    name: item?.name ?? "",
    status: item?.status ?? "active",
    allows_shipping: item?.allows_shipping ?? false,
  })

  return (
    <FormDialog
      title={item ? C.editTitle : C.addTitle}
      onClose={onClose}
      onSubmit={async () => {
        if (!(await valid())) return false
        await save.run({ id: item?.id ?? null, body: { ...values, name: values.name.trim() } })
      }}
    >
      <TextField
        label={C.name}
        apiField="name"
        required
        maxLength={100}
        value={values.name}
        error={error("name")}
        onChange={(event) => set("name", event.target.value)}
      />
      <SelectField
        label={C.status}
        apiField="status"
        description={C.statusHint}
        required
        options={statusOptions}
        value={values.status}
        onValueChange={(value) => set("status", value as CategoryStatus)}
      />
      <SwitchField
        label={C.allowsShipping}
        apiField="allows_shipping"
        description={C.allowsShippingHint}
        checked={values.allows_shipping}
        onCheckedChange={(checked) => set("allows_shipping", checked)}
      />
    </FormDialog>
  )
}

export function SeasonFormDialog({ item, onClose }: DialogProps<Season>) {
  const save = useSaveSeason()
  const { values, set, error, valid } = useZodForm(seasonSchema, {
    name: item?.name ?? "",
    start_date: item?.start_date ?? "",
    end_date: item?.end_date ?? "",
  })

  return (
    <FormDialog
      title={item ? S.editTitle : S.addTitle}
      description={S.statusHint}
      onClose={onClose}
      onSubmit={async () => {
        if (!(await valid())) return false
        await save.run({ id: item?.id ?? null, body: { ...values, name: values.name.trim() } })
      }}
    >
      <TextField
        label={S.name}
        apiField="name"
        required
        maxLength={100}
        value={values.name}
        error={error("name")}
        onChange={(event) => set("name", event.target.value)}
      />
      <DateField apiField="start_date" label={S.startDate} required value={values.start_date} error={error("start_date")} onChange={(event) => set("start_date", event.target.value)} />
      <DateField
        label={S.endDate}
        apiField="end_date"
        required
        value={values.end_date}
        min={values.start_date || undefined}
        error={error("end_date")}
        onChange={(event) => set("end_date", event.target.value)}
      />
    </FormDialog>
  )
}
