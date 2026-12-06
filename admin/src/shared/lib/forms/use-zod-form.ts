/**
 * @module use-zod-form
 * @purpose The admin form setup in one place: react-hook-form + zodResolver, the watched values, a typed
 *          setter, and each field's error message.
 * @rules - Validation runs on submit (`valid()`, or `parse()` for the schema's output when it transforms,
 *          e.g. text → number; both go through handleSubmit so the form counts as submitted); after the first submit each change re-validates, so a fixed field's
 *          error clears as it is edited.
 *        - `validatorSchema` turns an existing (unit-tested) validator returning { field: message } into a
 *          Zod schema, so the dialogs keep their tested rules and messages.
 * @used-by AdminFormDialog, EditPermissionsDialog, TaxonomyFormDialogs, OrderFormDialogs, GrandmaFormDialog,
 *          PlanFormDialog, SubscriptionRefundDialog, ProductForm, BoxFormDialog
 */
import { zodResolver } from "@hookform/resolvers/zod"
import { get, useForm, useWatch, type DefaultValues, type FieldValues, type Path, type PathValue } from "react-hook-form"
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

export function useZodForm<T extends FieldValues, Out = T>(schema: z.ZodType<Out, T>, defaultValues: T) {
  const form = useForm<T, unknown, Out>({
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

  /** Validates through handleSubmit (so the form counts as submitted) and returns the schema's output. */
  async function parse(): Promise<{ ok: true; data: Out } | { ok: false }> {
    let result: { ok: true; data: Out } | { ok: false } = { ok: false }
    await form.handleSubmit((data) => {
      result = { ok: true, data }
    })()
    return result
  }

  return {
    form,
    values,
    set,
    error: (key: Path<T>): string | undefined => {
      // `get` reads nested paths such as "channels.shipping".
      const message: unknown = get(errors, `${key}.message`)
      return typeof message === "string" ? message : undefined
    },
    /** Validates every field; false keeps the dialog open with the errors shown. */
    valid: async () => (await parse()).ok,
    parse,
  }
}
