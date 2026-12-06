/**
 * @component ResumePayment
 * @feature orders
 * @purpose Start or resume the electronic payment of a pending, unpaid order (hosted payment), and show its state.
 * @rules Moved out of OrderDetailsPage unchanged (Loujain's payments integration).
 * @used-by OrderDetailsPage
 */
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/shared/api"
import { useAuthStore } from "@/shared/auth/auth-store"
import { createPayment, openHostedPayment, paymentErrorMessage } from "@/features/payments/api"
import { usePaymentStatus } from "@/features/payments/usePaymentStatus"
import type { Order } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"

export function ResumePayment({ order }: { order: Order }) {
  const client = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)
  const method = order.payment_method
  const canPay = order.status === "pending" && order.payment_status === "unpaid" && method?.type === "electronic"
  const latest = order.payment_transactions.find((transaction) => transaction.status !== "failed") ?? order.payment_transactions.at(-1)
  const key = queryKeys.orders.one(userId, String(order.id))
  const mutationKey = ["order-payment", userId, String(order.id)]
  const start = useMutation({
    mutationKey,
    retry: false,
    mutationFn: (paymentMethodId: string) => createPayment({ order_id: String(order.id), payment_method_id: paymentMethodId }),
    onSettled: () => client.invalidateQueries({ queryKey: key, exact: true }),
  })
  const transaction = start.data?.transaction ?? latest
  const payment = usePaymentStatus(transaction?.id, canPay && transaction?.status === "pending")
  const status = payment.data ?? transaction
  if (!canPay) return null
  if (status?.status === "succeeded") return <p role="status">تم تأكيد الدفع. <button type="button" className="underline" onClick={() => void client.invalidateQueries({ queryKey: key })}>تحديث الطلب</button></p>
  const pending = status?.status === "pending"

  return (
    <div className="space-y-2">
      {start.isError && <FormAlert>{paymentErrorMessage(start.error)}</FormAlert>}
      {pending && <p role="status">معاملة الدفع قيد الانتظار. {payment.isError && <button type="button" className="underline" onClick={() => void payment.refetch()}>إعادة التحقق</button>}</p>}
      {status?.status === "failed" && <FormAlert>{status.failure_reason || "تعذّر إتمام الدفع."}</FormAlert>}
      <button type="button" disabled={start.isPending} onClick={() => {
        if (client.isMutating({ mutationKey, exact: true })) return
        start.mutate(String(pending ? status.payment_method_id : method.id), { onSuccess: openHostedPayment })
      }}
        className="h-10 rounded-lg bg-brand-burgundy px-5 text-brand-cream disabled:opacity-50">
        {start.isPending ? "جاري فتح جلسة الدفع…" : pending ? "استكمال الدفع الإلكتروني" : "بدء الدفع الإلكتروني"}
      </button>
    </div>
  )
}
