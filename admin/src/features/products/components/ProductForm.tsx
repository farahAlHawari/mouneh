/**
 * @component ProductForm
 * @feature products
 * @purpose Add / edit a product: basics, pricing and stock, sales channels and scheduling, in four cards.
 * @props product (null = add), canPriceStock, canPublish, onSave(input, updatedAt), onCancel.
 * @rules - Checked by productFormSchema (react-hook-form + zodResolver via useZodForm); no stock for
 *          made-to-order, no lead time unless it applies. Shipping is refused when the category does not allow it.
 *        - Price / stock and status / channels follow the admin's permissions; the Backend enforces them (403).
 *        - Saves with the product's updated_at; API errors show under their field and above the buttons.
 * @uses form fields, Card, useZodForm, useProductFormLookups
 * @used-by ProductFormPage
 */
import { useRef, useState, type FormEvent, type ReactNode } from "react"
import type { Path, PathValue } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { parseFulfillment, parseProductStatus, useProductFormLookups } from "@/features/products/hooks/useProducts"
import { channelLabels, fulfillmentLabels, productChannels, productLabels as L, statusLabels } from "@/features/products/labels"
import type { Channels, Product, ProductInput } from "@/features/products/types/product.types"
import { initialProductValues, productFormSchema, type ProductFormValues } from "@/features/products/validation/product.schema"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { SwitchField } from "@/shared/components/form-fields/SwitchField"
import { TextareaField } from "@/shared/components/form-fields/TextareaField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { sharedLabels } from "@/shared/labels"
import { toApiError, type ApiError } from "@/shared/lib/api/api-error"
import { useZodForm } from "@/shared/lib/forms/use-zod-form"

const noSeason = "__none__"
const fulfillmentOptions = Object.entries(fulfillmentLabels).map(([value, label]) => ({ value, label }))
const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({ value, label }))

type Field = keyof ProductFormValues | `channels.${keyof Channels}`

/**
 * productFormSchema without the fields that do not apply: no stock for made-to-order, and no lead time unless
 * it is made-to-order or the ready product already has one.
 */
function productSchema(product: Product | null) {
  return z
    .custom<ProductFormValues>((value) => typeof value === "object" && value !== null)
    .transform((values) => {
      const madeToOrder = values.fulfillment_type === "made_to_order"
      const showLeadTime = madeToOrder || (product?.fulfillment_type === "ready" && product.lead_time_days != null)
      return { ...values, stock: madeToOrder ? "" : values.stock, lead_time_days: showLeadTime ? values.lead_time_days : "" }
    })
    .pipe(productFormSchema)
}

function ProductSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">{children}</CardContent>
    </Card>
  )
}

function includeCurrent<T extends { id: string }>(list: readonly T[], current?: T | null): readonly T[] {
  return current && !list.some(({ id }) => id === current.id) ? [...list, current] : list
}

export function ProductForm({ product, canPriceStock, canPublish, onSave, onCancel }: {
  product: Product | null
  canPriceStock: boolean
  canPublish: boolean
  onSave: (input: ProductInput, updatedAt?: string) => Promise<void>
  onCancel: () => void
}) {
  const [schema] = useState(() => productSchema(product))
  const [initial] = useState(() => initialProductValues(product))
  const { form, values, set, error, parse } = useZodForm(schema, initial)
  const [updatedAt] = useState(product?.updated_at)
  const [serverError, setServerError] = useState<ApiError>()
  const [pending, setPending] = useState(false)
  const submitting = useRef(false)
  const lookups = useProductFormLookups()
  const lookupsFailed = [lookups.categories, lookups.grandmas, lookups.seasons].filter((query) => query.error)

  const canConfigure = product === null || canPublish
  const madeToOrder = values.fulfillment_type === "made_to_order"
  const showLeadTime = madeToOrder || (product?.fulfillment_type === "ready" && product.lead_time_days != null)
  const categories = includeCurrent(lookups.categories.data ?? [], product?.category)
  const grandmas = includeCurrent(lookups.grandmas.data ?? [], product?.grandma)
  const seasons = includeCurrent(lookups.seasons.data ?? [], product?.season)
  const category = categories.find(({ id }) => id === values.category_id)

  const fieldError = (field: Field) => error(field) ?? serverError?.fieldErrors[field]
  function setField<K extends Path<ProductFormValues>>(key: K, value: PathValue<ProductFormValues, K>) {
    set(key, value)
    setServerError(undefined)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    setServerError(undefined)
    const result = await parse()
    const invalidShipping = category?.allows_shipping === false && values.channels.shipping
    if (invalidShipping) form.setError("channels.shipping", { message: L.shippingBlocked })
    if (!result.ok || invalidShipping) return

    submitting.current = true
    setPending(true)
    try {
      await onSave(result.data, updatedAt)
    } catch (error) {
      setServerError(toApiError(error))
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  const missingRequiredOptions = !product && (!lookups.categories.data || !lookups.grandmas.data)
  const canChangeFulfillment = canConfigure && canPriceStock

  return (
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      {lookupsFailed.length > 0 && (
        <ErrorState
          title={L.lookupsError}
          description={lookupsFailed[0]?.error?.message}
          onRetry={() => lookupsFailed.forEach((query) => query.refetch())}
          isRetrying={lookupsFailed.some((query) => query.isRetrying)}
        />
      )}
      <fieldset disabled={pending} className="flex min-w-0 flex-col gap-4">
        <ProductSection title={L.basics}>
          <TextField label={L.name} required value={values.name} error={fieldError("name")}
            onChange={(event) => setField("name", event.target.value)} />
          <SelectField
            label={L.status}
            required
            value={values.status}
            options={canPublish ? statusOptions : statusOptions.filter(({ value }) => value === values.status)}
            disabled={pending || Boolean(product) || !canPublish}
            description={product && canPublish ? L.statusHint : undefined}
            error={fieldError("status")}
            onValueChange={(value) => {
              const status = parseProductStatus(value)
              if (status) setField("status", status)
            }}
          />
          <SelectField
            label={L.category}
            required
            value={values.category_id}
            options={categories.map(({ id, name, status, allows_shipping }) => ({
              value: id,
              label: status === "hidden" ? L.hiddenCategory(name) : name,
              disabled: !canConfigure && values.channels.shipping && !allows_shipping && id !== values.category_id,
            }))}
            disabled={pending || (!categories.length && lookups.categories.isLoading)}
            description={category?.status === "hidden" ? L.hiddenCategoryHint : undefined}
            error={fieldError("category_id")}
            onValueChange={(value) => {
              setField("category_id", value)
              form.clearErrors("channels.shipping")
            }}
          />
          <SelectField
            label={L.grandma}
            required
            value={values.grandma_id}
            options={grandmas.map(({ id, name }) => ({ value: id, label: name }))}
            disabled={pending || (!grandmas.length && lookups.grandmas.isLoading)}
            error={fieldError("grandma_id")}
            onValueChange={(value) => setField("grandma_id", value)}
          />
          <SelectField
            label={L.season}
            value={values.season_id || noSeason}
            options={[{ value: noSeason, label: L.noSeason }, ...seasons.map(({ id, name }) => ({ value: id, label: name }))]}
            disabled={pending || lookups.seasons.isLoading}
            error={fieldError("season_id")}
            onValueChange={(value) => setField("season_id", value === noSeason ? "" : value)}
          />
          <div className="sm:col-span-2">
            <TextareaField label={L.productDescription} rows={3} value={values.description} error={fieldError("description")}
              onChange={(event) => setField("description", event.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <TextareaField label={L.storage} rows={2} value={values.storage_method} error={fieldError("storage_method")}
              onChange={(event) => setField("storage_method", event.target.value)} />
          </div>
        </ProductSection>

        <ProductSection title={L.pricing}>
          <NumberField label={L.price} required disabled={!canPriceStock} min={0} step="0.01"
            value={values.price} error={fieldError("price")} onChange={(event) => setField("price", event.target.value)} />
          <TextField label={L.unit} required description={L.unitHint} value={values.sale_unit} error={fieldError("sale_unit")}
            onChange={(event) => setField("sale_unit", event.target.value)} />
          {madeToOrder ? (
            <p className="self-center text-sm text-muted-foreground">{L.noStock}</p>
          ) : (
            <NumberField label={L.stock} required disabled={!canPriceStock} min={0} step="any" description={L.stockHint}
              value={values.stock} error={fieldError("stock")} onChange={(event) => setField("stock", event.target.value)} />
          )}
        </ProductSection>

        <ProductSection title={L.salesChannels}>
          {productChannels.map((channel) => (
            <SwitchField
              key={channel}
              label={channelLabels[channel]}
              checked={values.channels[channel]}
              disabled={pending || !canConfigure || (channel === "shipping" && !category?.allows_shipping && !values.channels.shipping)}
              description={channel === "shipping" && !category?.allows_shipping ? (category ? L.shippingBlocked : L.selectCategory) : undefined}
              error={fieldError(`channels.${channel}`)}
              onCheckedChange={(checked) => {
                setField("channels", { ...values.channels, [channel]: checked })
                form.clearErrors(`channels.${channel}`)
              }}
            />
          ))}
        </ProductSection>

        <ProductSection title={L.scheduling}>
          <SelectField
            label={L.fulfillment}
            required
            value={values.fulfillment_type}
            options={fulfillmentOptions}
            disabled={pending || !canChangeFulfillment}
            description={L.availabilityHint}
            error={fieldError("fulfillment_type")}
            onValueChange={(value) => {
              const fulfillment = parseFulfillment(value)
              if (fulfillment) setField("fulfillment_type", fulfillment)
            }}
          />
          {showLeadTime && (
            <NumberField label={L.leadTime} required={madeToOrder} disabled={!canConfigure} min={1} step={1}
              value={values.lead_time_days} error={fieldError("lead_time_days")}
              onChange={(event) => setField("lead_time_days", event.target.value)} />
          )}
          <SwitchField
            label={L.allowScheduling}
            checked={madeToOrder || values.allow_scheduling}
            disabled={pending || madeToOrder || !canConfigure}
            description={madeToOrder ? L.requiredScheduling : undefined}
            error={fieldError("allow_scheduling")}
            onCheckedChange={(checked) => setField("allow_scheduling", checked)}
          />
        </ProductSection>
      </fieldset>

      {serverError && (
        <div role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          <p>{serverError.message}</p>
          {serverError.fieldErrors.channels && <p>{serverError.fieldErrors.channels}</p>}
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
          {sharedLabels.form.cancel}
        </Button>
        <Button type="submit" disabled={pending || missingRequiredOptions}>
          {pending && <Spinner />}{sharedLabels.form.save}
        </Button>
      </div>
    </form>
  )
}
