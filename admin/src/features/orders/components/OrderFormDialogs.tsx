/**
 * @component ShipmentDialog, DeliveryNoteDialog, RefundDialog
 * @feature orders
 * @purpose Small forms for the order actions that need input:
 *          - shipment: tracking number (required) + shipping company (free text) — PUT /shipment;
 *          - delivery note: the delivery-responsible note (optional, 500 chars) — PATCH order;
 *          - refund: amount (> 0) + reason (required) — POST /refunds.
 * @props order (current values), onClose, onSubmit (runs the mutation; throws ApiError on failure).
 * @rules - Client checks mirror the Swagger limits only; the Backend validates (422) and decides
 *          the rules (409, e.g. refund above the paid amount).
 *        - Mounted only while open (FormDialog), so each opening starts fresh.
 *        - Forms run on react-hook-form + zodResolver (useZodForm, schemas in order-forms.schema).
 * @uses FormDialog, TextField, NumberField, TextareaField, useZodForm
 * @used-by OrderActionsBar
 */
import { ordersLabels } from "@/features/orders/labels"
import type { RefundRequest, ShipmentRequest } from "@/features/orders/types/order-api.types"
import type { OrderDetails } from "@/features/orders/types/order.types"
import { deliveryNoteSchema, refundSchema, shipmentSchema } from "@/features/orders/validation/order-forms.schema"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { TextareaField } from "@/shared/components/form-fields/TextareaField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { useZodForm } from "@/shared/lib/forms/use-zod-form"
import { formatAmount } from "@/shared/lib/format/number"

const a = ordersLabels.actions

type DialogProps<TBody> = {
  order: OrderDetails
  onClose: () => void
  onSubmit: (body: TBody) => Promise<void>
}

export function ShipmentDialog({ order, onClose, onSubmit }: DialogProps<ShipmentRequest>) {
  const { values, set, error, valid } = useZodForm(shipmentSchema, {
    tracking: order.shipping?.tracking_number ?? "",
    company: order.shipping?.shipping_company_name ?? "",
  })

  return (
    <FormDialog
      title={a.shipmentTitle}
      description={a.shipmentDescription}
      onClose={onClose}
      onSubmit={async () => {
        if (!(await valid())) return false
        await onSubmit({ tracking_number: values.tracking.trim(), shipping_company_name: values.company.trim() || null })
      }}
    >
      <TextField
        label={a.trackingNumber}
        apiField="tracking_number"
        required
        dir="ltr"
        maxLength={100}
        value={values.tracking}
        error={error("tracking")}
        onChange={(event) => set("tracking", event.target.value)}
      />
      <TextField
        label={a.shippingCompany}
        apiField="shipping_company_name"
        maxLength={100}
        value={values.company}
        onChange={(event) => set("company", event.target.value)}
      />
    </FormDialog>
  )
}

export function DeliveryNoteDialog({ order, onClose, onSubmit }: DialogProps<string | null>) {
  const { values, set } = useZodForm(deliveryNoteSchema, { note: order.delivery_responsible_note ?? "" })

  return (
    <FormDialog
      title={a.deliveryNoteTitle}
      description={a.deliveryNoteDescription}
      onClose={onClose}
      onSubmit={() => onSubmit(values.note.trim() || null)}
    >
      <TextareaField
        label={a.deliveryNote}
        apiField="delivery_responsible_note"
        maxLength={500}
        value={values.note}
        onChange={(event) => set("note", event.target.value)}
      />
    </FormDialog>
  )
}

export function RefundDialog({ order, onClose, onSubmit }: DialogProps<RefundRequest>) {
  const { values, set, error, valid } = useZodForm(refundSchema, { amount: "", reason: "" })

  return (
    <FormDialog
      title={a.refundTitle}
      description={a.refundDescription(formatAmount(order.total_amount))}
      submitLabel={a.refund}
      onClose={onClose}
      onSubmit={async () => {
        if (!(await valid())) return false
        await onSubmit({ amount: Number(values.amount), reason: values.reason.trim() })
      }}
    >
      <NumberField
        label={a.refundAmount}
        apiField="amount"
        required
        min={0.01}
        step={0.01}
        value={values.amount}
        error={error("amount")}
        onChange={(event) => set("amount", event.target.value)}
      />
      <TextareaField
        label={a.refundReason}
        apiField="reason"
        required
        maxLength={1000}
        value={values.reason}
        error={error("reason")}
        onChange={(event) => set("reason", event.target.value)}
      />
    </FormDialog>
  )
}
