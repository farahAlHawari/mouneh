/**
 * @component SubscriptionRefundDialog, CancellationReviewDialog
 * @feature subscriptions
 * @purpose Record a refund on a subscription, or review a cancellation request (approve = refund form,
 *          reject = confirmation).
 * @props subscription, request + approve (review), onClose.
 * @rules - Amount and reason checked by refundSchema (react-hook-form + zodResolver via useZodForm); the amount
 *          cannot exceed the refundable balance (paid − refunded).
 *        - A network / timeout / server error leaves the result unknown: the form locks and the data refetches.
 * @uses FormDialog, ConfirmDialog, NumberField, TextareaField, useZodForm, useRecordRefund, useReviewCancellation
 * @used-by SubscriptionDetailsPage
 */
import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

import { useRecordRefund, useReviewCancellation } from "@/features/subscriptions/hooks/useSubscriptions"
import { subscriptionLabels as L } from "@/features/subscriptions/labels"
import type { Cancellation, RefundInput, Subscription } from "@/features/subscriptions/types/subscription.types"
import { refundableAmount, refundSchema } from "@/features/subscriptions/validation/subscription.schema"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { TextareaField } from "@/shared/components/form-fields/TextareaField"
import { ApiError, toApiError } from "@/shared/lib/api/api-error"
import { useZodForm } from "@/shared/lib/forms/use-zod-form"
import { formatAmount } from "@/shared/lib/format/number"
import { queryKeys } from "@/shared/lib/query/query-keys"

function RefundForm({ subscription, approve, run, onClose }: {
  subscription: Subscription
  approve?: boolean
  run: (data: RefundInput) => Promise<unknown>
  onClose: () => void
}) {
  const client = useQueryClient()
  const { form, values, set, error, parse } = useZodForm(refundSchema, { amount: "", reason: "" })
  const [uncertain, setUncertain] = useState(false)
  const balance = refundableAmount(subscription)
  const title = approve ? L.cancellation.approve : L.refund.add

  async function submit() {
    const parsed = await parse()
    if (!parsed.ok) return false
    if (balance !== undefined && parsed.data.amount > balance) {
      form.setError("amount", { message: L.refund.invalidAmount })
      return false
    }
    try {
      await run(parsed.data)
    } catch (error) {
      const { kind } = toApiError(error)
      if (kind === "network" || kind === "timeout" || kind === "server") {
        setUncertain(true)
        void client.invalidateQueries({ queryKey: queryKeys.subscriptions.detail(subscription.id) })
        if (approve) void client.invalidateQueries({ queryKey: queryKeys.subscriptions.cancellations() })
        throw new ApiError(kind, { message: L.refund.uncertain })
      }
      throw error
    }
  }

  return (
    <FormDialog title={title} description={approve ? L.cancellation.approveNote : L.refund.note}
      submitLabel={title} onClose={onClose} onSubmit={submit} submitDisabled={uncertain || balance === 0}>
      <NumberField label={L.refund.amount} apiField="amount" required min={0.01} max={balance} step="0.01" value={values.amount}
        description={balance === undefined ? undefined : `${L.refund.balance} ${formatAmount(balance)}`}
        error={error("amount")} onChange={(event) => set("amount", event.target.value)} />
      <TextareaField label={L.refund.reason} apiField="reason" required value={values.reason} error={error("reason")}
        onChange={(event) => set("reason", event.target.value)} />
    </FormDialog>
  )
}

export function SubscriptionRefundDialog({ subscription, onClose }: { subscription: Subscription; onClose: () => void }) {
  const action = useRecordRefund(subscription.id)
  return <RefundForm subscription={subscription} run={action.run} onClose={onClose} />
}

export function CancellationReviewDialog({ subscription, request, approve, onClose }: {
  subscription: Subscription; request: Cancellation; approve: boolean; onClose: () => void
}) {
  const action = useReviewCancellation(subscription.id, request.id, approve)
  if (approve) return <RefundForm subscription={subscription} approve run={action.run} onClose={onClose} />

  return (
    <ConfirmDialog open onOpenChange={(open) => !open && onClose()} title={L.cancellation.reject}
      description={L.cancellation.rejectNote}
      confirmLabel={L.cancellation.reject} destructive onConfirm={async () => { await action.run() }} />
  )
}
