/**
 * @schema order action forms
 * @feature orders
 * @purpose Zod schemas for the order action dialogs, mirroring the Swagger limits only:
 *          shipment (tracking number required), delivery note (optional), refund (amount > 0 with at most two
 *          decimals, reason required).
 * @rules The Backend validates for real (422) and decides the rules (409, e.g. refund above the paid amount).
 * @used-by OrderFormDialogs
 */
import { z } from "zod"

import { ordersLabels } from "@/features/orders/labels"

const a = ordersLabels.actions

export const shipmentSchema = z.object({
  tracking: z.string().refine((v) => v.trim().length > 0, { error: a.trackingRequired }),
  company: z.string(),
})

export const deliveryNoteSchema = z.object({ note: z.string() })

/** A positive amount with at most two decimals (the refund is in the order's currency). */
export function isRefundAmount(text: string): boolean {
  const value = Number(text)
  return text.trim() !== "" && Number.isFinite(value) && value > 0 && Math.abs(Math.round(value * 100) - value * 100) < 1e-6
}

export const refundSchema = z.object({
  amount: z.string().refine(isRefundAmount, { error: a.amountInvalid }),
  reason: z.string().refine((v) => v.trim().length > 0, { error: a.refundReasonRequired }),
})
