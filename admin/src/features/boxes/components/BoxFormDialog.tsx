/**
 * @component BoxFormDialog
 * @feature boxes
 * @purpose Add / edit a box (concept §18): grandma, category, season, name, description, price,
 *          sale unit, storage, publish status, fulfillment (lead time / stock), scheduling,
 *          sales channels incl. shipping eligibility, contents with quantities.
 * @props boxId (null = add), onClose.
 * @data Loads the box (edit) and lookups through boxes hooks; saves with useSaveBox
 *       (POST / PUT /admin/products with `box`).
 * @rules - Guides the Swagger rules; the Backend enforces them (422 / 409):
 *          made_to_order ⇒ lead time ≥ 1, scheduling on, no stock; ready ⇒ stock required;
 *          shipping only when the category allows it (`allows_shipping`, v3.1.0) and every product
 *          in the box is shippable.
 *        - No QR / voice-message linking in the dashboard (Farah, 2026-12-01): an existing
 *          `voice_message_id` is sent back unchanged; new boxes send none.
 *        - Field permissions (Backend): price / stock ← products.manage_price_stock; status,
 *          fulfillment, lead time, scheduling and channels ← products.manage_availability_publish.
 *          Without the key the fields are disabled; a new box then stays a draft.
 *        - Changing the grandma clears product contents (and an existing voice link, which must
 *          belong to the same grandma).
 *        - Product fields are built here until Part A's shared fields component exists (C8).
 *        - react-hook-form + zodResolver (coach review 2026-12-05): values, schema and API conversion in
 *          lib/box-form.ts; the contents rows in BoxContentsSection. Errors show after the first submit, then live.
 * @uses FormDialog, form fields, BoxContentsSection, box-form, useBoxLookups, useGrandmaContent
 * @used-by BoxesPage
 */
import { zodResolver } from "@hookform/resolvers/zod"
import { type ReactNode } from "react"
import { useForm, useWatch } from "react-hook-form"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { BoxContentsSection } from "@/features/boxes/components/BoxContentsSection"
import { useBox, useBoxLookups, useGrandmaContent, useSaveBox } from "@/features/boxes/hooks/useBoxes"
import { boxesLabels, fulfillmentLabels, productStatusLabels } from "@/features/boxes/labels"
import { boxFormSchema, EMPTY_BOX, toBoxFormValues, toBoxInput, type BoxFormValues } from "@/features/boxes/lib/box-form"
import type { FulfillmentType, ProductStatus } from "@/features/boxes/types/box.types"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { SwitchField } from "@/shared/components/form-fields/SwitchField"
import { TextareaField } from "@/shared/components/form-fields/TextareaField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { usePermission } from "@/shared/hooks/usePermission"

const F = boxesLabels.form
const NONE = "__none__"

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3 rounded-lg border p-3">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      {children}
    </fieldset>
  )
}

export function BoxFormDialog({ boxId, onClose }: { boxId: string | null; onClose: () => void }) {
  const box = useBox(boxId, { alwaysFresh: true })
  // Lookups start together with the box (no waterfall); BoxForm reads the same cached queries.
  useBoxLookups()

  if (boxId && (!box.data)) {
    return (
      <FormDialog title={F.editTitle} onClose={onClose} onSubmit={() => false} submitDisabled>
        {box.error ? <ErrorState kind={box.error.kind} description={box.error.message} onRetry={box.refetch} /> : <LoadingState className="min-h-32" />}
      </FormDialog>
    )
  }
  return <BoxForm boxId={boxId} initial={box.data ? toBoxFormValues(box.data) : EMPTY_BOX} onClose={onClose} />
}

function BoxForm({ boxId, initial, onClose }: { boxId: string | null; initial: BoxFormValues; onClose: () => void }) {
  const form = useForm<BoxFormValues>({ defaultValues: initial, resolver: zodResolver(boxFormSchema), mode: "onSubmit" })
  // Every field has a default value, so the watched form is always complete.
  const v = useWatch({ control: form.control }) as BoxFormValues
  const errors = form.formState.errors
  const lookups = useBoxLookups()
  const save = useSaveBox(boxId)
  const { can } = usePermission()
  // The Backend answers 403 when these fields change without their own permission.
  const canPrice = can(PERMISSIONS.productsManagePriceStock)
  const canPublish = can(PERMISSIONS.productsManageAvailabilityPublish)
  const lockPublish = boxId !== null && !canPublish
  const products = useGrandmaContent(v.grandma_id || null)

  const set = <K extends keyof BoxFormValues>(key: K, value: BoxFormValues[K]) =>
    form.setValue(key, value as never, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })
  const madeToOrder = v.fulfillment_type === "made_to_order"
  const productOptions = products.data ?? []
  const shippableById = new Map(productOptions.map((p) => [p.id, p.shippable]))
  const contentBlocksShipping = v.items.some((item) => item.product_id && shippableById.get(item.product_id) === false)
  const category = lookups.categories.data?.find((c) => c.id === v.category_id)
  const categoryBlocksShipping = category ? !category.allows_shipping : false
  const shippingBlocked = contentBlocksShipping || categoryBlocksShipping
  const hasTextItems = v.items.some((item) => !item.product_id)

  const options = (list: { id: string; name: string }[] | undefined) => (list ?? []).map((o) => ({ value: o.id, label: o.name }))

  return (
    <FormDialog
      wide
      title={boxId ? F.editTitle : F.addTitle}
      description={F.description}
      onClose={onClose}
      onSubmit={async () => {
        if (!(await form.trigger())) return false
        const v = form.getValues()
        await save.run(toBoxInput({ ...v, channels: { ...v.channels, shipping: v.channels.shipping && (lockPublish || !shippingBlocked) } }))
      }}
    >
      <Section title={F.sections.basics}>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label={F.grandma}
            apiField="grandma_id"
            required
            options={options(lookups.grandmas.data)}
            value={v.grandma_id || undefined}
            error={errors.grandma_id?.message ?? lookups.grandmas.error?.message}
            onValueChange={(value) => {
              set("grandma_id", value)
              set("voice_message_id", null)
              set("items", form.getValues("items").filter((item) => !item.product_id))
            }}
          />
          <SelectField
            label={F.category}
            apiField="category_id"
            required
            options={options(lookups.categories.data)}
            value={v.category_id || undefined}
            error={errors.category_id?.message ?? lookups.categories.error?.message}
            onValueChange={(value) => set("category_id", value)}
          />
          <SelectField
            label={F.season}
            apiField="season_id"
            options={[{ value: NONE, label: F.noSeason }, ...options(lookups.seasons.data)]}
            value={v.season_id ?? NONE}
            onValueChange={(value) => set("season_id", value === NONE ? null : value)}
          />
          <TextField label={F.name} apiField="name" required maxLength={200} value={v.name} error={errors.name?.message} onChange={(e) => set("name", e.target.value)} />
        </div>
        <TextareaField label={F.descriptionField} apiField="description" value={v.description} onChange={(e) => set("description", e.target.value)} />
      </Section>

      <Section title={F.sections.sale}>
        <div className="grid gap-3 sm:grid-cols-3">
          <NumberField label={F.price} apiField="price" disabled={!canPrice} required min={0} step={0.01} value={v.price} error={errors.price?.message} onChange={(e) => set("price", e.target.value)} />
          <TextField label={F.saleUnit} apiField="sale_unit" required maxLength={50} value={v.sale_unit} error={errors.sale_unit?.message} onChange={(e) => set("sale_unit", e.target.value)} />
          <SelectField
            label={F.status}
            apiField="status"
            disabled={!canPublish}
            required
            options={(Object.keys(productStatusLabels) as ProductStatus[]).map((value) => ({ value, label: productStatusLabels[value] }))}
            value={v.status}
            onValueChange={(value) => set("status", value as ProductStatus)}
          />
          <SelectField
            label={F.fulfillment}
            apiField="fulfillment_type"
            disabled={lockPublish}
            required
            options={(Object.keys(fulfillmentLabels) as FulfillmentType[]).map((value) => ({ value, label: fulfillmentLabels[value] }))}
            value={v.fulfillment_type}
            onValueChange={(value) => set("fulfillment_type", value as FulfillmentType)}
          />
          <NumberField
            label={F.leadTime}
            apiField="lead_time_days"
            disabled={lockPublish}
            required={madeToOrder}
            min={1}
            step={1}
            value={v.lead_time_days}
            error={errors.lead_time_days?.message}
            onChange={(e) => set("lead_time_days", e.target.value)}
          />
          {!madeToOrder && (
            <NumberField label={F.stock} apiField="stock" disabled={!canPrice} required min={0} value={v.stock} error={errors.stock?.message} onChange={(e) => set("stock", e.target.value)} />
          )}
        </div>
        <TextField label={F.storage} apiField="storage_method" maxLength={500} value={v.storage_method} onChange={(e) => set("storage_method", e.target.value)} />
        <SwitchField
          label={F.allowScheduling}
          apiField="allow_scheduling"
          description={madeToOrder ? F.madeToOrderScheduling : undefined}
          checked={madeToOrder || v.allow_scheduling}
          disabled={madeToOrder || lockPublish}
          onCheckedChange={(checked) => set("allow_scheduling", checked)}
        />
      </Section>

      <Section title={F.sections.channels}>
        <div className="grid gap-3 sm:grid-cols-3">
          {(["regular", "shipping", "event"] as const).map((channel) => (
            <SwitchField
              key={channel}
              label={boxesLabels.channels[channel]}
              apiField={`channels.${channel}`}
              checked={channel === "shipping" ? v.channels.shipping && !shippingBlocked : v.channels[channel]}
              disabled={lockPublish || (channel === "shipping" && shippingBlocked)}
              onCheckedChange={(checked) => set("channels", { ...v.channels, [channel]: checked })}
            />
          ))}
        </div>
        {shippingBlocked && (
          <p className="rounded-md bg-warning/15 px-3 py-2 text-sm">
            {categoryBlocksShipping ? F.shippingCategoryBlocked : F.shippingBlocked}
          </p>
        )}
        {!shippingBlocked && v.channels.shipping && hasTextItems && <p className="text-sm text-muted-foreground">{F.shippingFreeText}</p>}
      </Section>

      <Section title={F.sections.contents}>
        <BoxContentsSection
          items={v.items}
          products={productOptions}
          hasGrandma={Boolean(v.grandma_id)}
          error={errors.items?.message ?? errors.items?.root?.message}
          onChange={(items) => set("items", items)}
        />
      </Section>

    </FormDialog>
  )
}
