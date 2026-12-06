/**
 * @module use-zod-form
 * @purpose The admin form setup in one place: react-hook-form + zodResolver, the watched values, a typed
 *          setter, and each field's error message.
 * @rules - Validation runs on submit (`valid()` = form.trigger()); after the first submit each change
 *          re-validates, so a fixed field's error clears as it is edited.
 *        - `validatorSchema` turns an existing (unit-tested) validator returning { field: message } into a
 *          Zod schema, so the dialogs keep their tested rules and messages.
 * @used-by AdminFormDialog, EditPermissionsDialog, TaxonomyFormDialogs, OrderFormDialogs, GrandmaFormDialog,
 *          PlanFormDialog, SubscriptionRefundDialog
 */
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch, type DefaultValues, type FieldValues, type Path, type PathValue } from "react-hook-form"
import { z } from "zod"

export type FieldMessages = Partial<Record<string, string | undefined>>

/** A Zod schema whose issues are the messages an existing validator returns, keyed by field. */
export function validatorSchema<T>(validate: (values: T) => FieldMessages) {
  return z
    .custom<T>((value) => typeof value === "object" && value !== null)
    .superRefine((values, ctx) => {
      for (const [path, message] of Object.entries(validate(values))) {
        if (message) ctx.addIssue({ code: "custom", path: [path], message })
      }
    })
}

export function useZodForm<T extends FieldValues>(schema: z.ZodType<T, T>, defaultValues: T) {
  const form = useForm<T, unknown, T>({
    defaultValues: defaultValues as DefaultValues<T>,
    resolver: zodResolver(schema),
    mode: "onSubmit",
  })
  // Every field has a default value, so the watched form is always complete.
  const values = useWatch({ control: form.control }) as T
  const { errors, isSubmitted } = form.formState

  function set<K extends Path<T>>(key: K, value: PathValue<T, K>) {
    form.setValue(key, value, { shouldDirty: true, shouldValidate: isSubmitted })
  }

  return {
    form,
    values,
    set,
    error: (key: Path<T>): string | undefined => {
      const entry = errors[key]
      return typeof entry?.message === "string" ? entry.message : undefined
    },
    /** Validates every field; false keeps the dialog open with the errors shown. */
    valid: () => form.trigger(),
  }
}
