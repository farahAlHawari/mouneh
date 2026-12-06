/**
 * @page CheckoutPage
 * @feature checkout
 * @purpose /checkout for every order type (the type comes from the cart) and the success popup.
 * @data useCart; the placed order keeps a snapshot of the items because the cart is cleared on success.
 * @layout Title Bold 44 (Figma), then the stepper at the start (right) in a 900px block, 33px above the steps.
 * @rules Guarded by RequireAuth. An empty cart goes back to /cart. Changing the cart type restarts the flow.
 *        Opens at the top of the page so the title is never left under the sticky header (coach review 2026-12-05);
 *        the title also keeps the header's height as scroll margin.
 * @used-by router (/checkout)
 * @spec concept §5 · Figma «إتمام الطلب»
 */
import "@/shared/styles/motion.css"
import "@/shared/styles/b-tokens.css"
import { useLayoutEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { useAuthStore } from "@/shared/auth"
import { useCart, type CartItem } from "@/shared/cart"
import { MergeCartDialog } from "@/shared/cart/MergeCartDialog"
import type { Order, OrderType, PaymentMethod } from "@/shared/types/api"
import { CheckoutFlow } from "../components/CheckoutFlow"
import { OrderPlacedDialog } from "../components/OrderPlacedDialog"
import { CheckoutDraftScope, checkoutCartSignature } from "../lib/checkout-draft"
import { CHECKOUT_LABELS } from "../labels"

type Placed = { order: Order; method: PaymentMethod; items: CartItem[]; orderType: OrderType }

export function CheckoutPage() {
  const owner = useAuthStore((state) => state.user?.id)
  const sessionKey = useAuthStore((state) => state.sessionKey)
  return owner ? <CustomerCheckout key={JSON.stringify([owner, sessionKey])} /> : null
}

function CustomerCheckout() {
  const cart = useCart()
  // A block body: in current Chrome scrollTo returns a Promise, and an effect must return nothing or a cleanup.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])
  const [placed, setPlaced] = useState<Placed | null>(null)
  const items = placed?.items ?? cart.items
  const orderType = placed?.orderType ?? cart.orderType

  if (items.length === 0 || !orderType) return <Navigate to="/cart" replace />

  const cartScope = checkoutCartSignature(orderType, items)
  return (
    <div className="min-h-[calc(100svh-511px)] bg-(--b-surface) pb-16">
      <Container className="m-enter max-w-[1384px]">
        <h1 className="scroll-mt-22 pt-10 pb-6 xl:scroll-mt-[107px] text-[36px] leading-none font-bold text-brand-burgundy sm:text-[44px] lg:pt-16 lg:pb-[22px]">{CHECKOUT_LABELS.title}</h1>
        <CheckoutDraftScope.Provider value={cartScope}>
          <CheckoutFlow
            key={cartScope}
            orderType={orderType}
            items={items}
            placed={placed !== null}
            onPlaced={(order, draft) => {
              if (draft.paymentMethod) setPlaced({ order, method: draft.paymentMethod, items, orderType })
            }}
          />
        </CheckoutDraftScope.Provider>
      </Container>
      {placed ? <OrderPlacedDialog order={placed.order} method={placed.method} /> : <MergeCartDialog />}
    </div>
  )
}
