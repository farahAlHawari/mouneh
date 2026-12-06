/**
 * @hook useCheckout
 * @feature checkout
 * @purpose The checkout state of every order type: steps, draft, preview, popups and order creation.
 * @rules - Where the customer got to is saved (lib/checkout-draft) and restored for every type (regular, scheduled,
 *          shipping, event) after a refresh or a trip to the cart, while the cart is unchanged. Restored values are
 *          checked again (address still saved, slot still open, dates not past, payment method active) and priced
 *          again before the summary steps open; the flow resumes at the first step that is no longer valid.
 *        - The payment card is never restored: the review step asks for it again.
 *        - The restore's fetches retry once when cancelled (a step's own query on the same key unmounting cancels the
 *          shared fetch): before this a reload mid-checkout showed «حدث خطأ غير متوقع» and went back to step 1.
 * @used-by components/CheckoutFlow
 */
import { useCallback, useEffect, useRef, useState } from "react"
import { isCancelledError, useQueryClient, type FetchQueryOptions, type QueryClient, type QueryKey } from "@tanstack/react-query"
import { QUERY_POLICY, queryKeys, toApiError } from "@/shared/api"
import { addressApi } from "@/shared/address/address-api"
import { useAuthStore } from "@/shared/auth"
import { refreshNotifications } from "@/shared/notifications/refresh-notifications"
import { useCart, type CartItem, type CartSchedule } from "@/shared/cart"
import type { Address, Order, OrderPreview, OrderType } from "@/shared/types/api"
import { clearDraft, clearDraftGroup, draftKey, readDraft, writeDraft } from "@/shared/lib/form-draft"
import { checkoutApi } from "../api"
import { getCart, useCartStore } from "@/shared/cart/cart-store"
import { getScheduling } from "@/shared/cart/cart-rules"
import { CHECKOUT_LABELS } from "../labels"
import { availableSchedule, checkoutCartSignature, checkoutFormName, checkoutScopeMatches, readCheckoutDraft, restoredCheckoutStep, restoredForms, saveCheckoutDraft } from "../lib/checkout-draft"
import { buildCheckoutRequest, EMPTY_DRAFT, GIFT_ALLOWED, type CheckoutDraft } from "../lib/checkout-request"
import { requiresPriceConsent, type PriceChange } from "../lib/checkout-pricing"
import { staleReferences, toCheckoutProblem } from "../lib/checkout-errors"

/**
 * fetchQuery for the restore: a step's own useQuery on the same key can unmount while the restore waits, and
 * TanStack then cancels the shared fetch (CancelledError). One retry runs after that observer is gone.
 */
function fetchFresh<TData, TKey extends QueryKey>(client: QueryClient, options: FetchQueryOptions<TData, Error, TData, TKey>) {
  return client.fetchQuery(options).catch((error: unknown) => {
    if (isCancelledError(error)) return client.fetchQuery(options)
    throw error
  })
}

export type CheckoutPopup =
  | { kind: "price"; preview: OrderPreview; changes: PriceChange[]; nextStep: number }
  | { kind: "zone"; step: number }
  | { kind: "date"; beforeLead: boolean }

type Options = {
  orderType: OrderType
  items: CartItem[]
  onPlaced: (order: Order, draft: CheckoutDraft) => void
}

export function useCheckout({ orderType, items, onPlaced }: Options) {
  const cart = useCart()
  const [scope] = useState(() => {
    const { user, sessionKey } = useAuthStore.getState()
    return { owner: user?.id, sessionKey, cart: checkoutCartSignature(orderType, items) }
  })
  const savedKey = draftKey(scope.owner, "checkout.state")
  const [restored] = useState(() => readCheckoutDraft(readDraft(savedKey), scope.cart))
  const lastQuotedTotal = useRef(restored?.quotedTotal ?? null)
  const [restoring, setRestoring] = useState(Boolean(restored && restored.step > 1))
  const started = useRef(false)
  const placed = useRef(false)
  const [draft, setDraft] = useState<CheckoutDraft>(() => {
    const shippingCountryId = useCartStore.getState().shippingCountryId
    const shippingInfo = orderType === "shipping" && shippingCountryId
      ? { shipping_country_id: shippingCountryId, shipping_city_id: "", recipient_city: "", recipient_name: "", recipient_phone: "", recipient_address: "", address_place: "" }
      : null
    return { ...EMPTY_DRAFT, schedule: cart.schedule ?? null, shippingInfo }
  })
  const [step, setStep] = useState(1)
  const [preview, setPreview] = useState<OrderPreview | null>(null)
  const [popup, setPopup] = useState<CheckoutPopup | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [requiresSchedule, setRequiresSchedule] = useState(false)
  const scheduling = requiresSchedule ? "required" : getScheduling(items)
  const [busy, setBusyState] = useState(false)
  const locked = useRef(false)
  const client = useQueryClient()

  const isCurrent = useCallback(() => {
    const { user, sessionKey } = useAuthStore.getState()
    const current = getCart(useCartStore.getState().carts, user?.id ?? "guest")
    return current.orderType === orderType &&
      checkoutScopeMatches(scope, user?.id, sessionKey, checkoutCartSignature(orderType, current.items))
  }, [orderType, scope])

  function setBusy(value: boolean) {
    locked.current = value
    setBusyState(value)
  }

  function clearSchedule() {
    setDraft((current) => ({ ...current, schedule: null }))
    cart.setSchedule(undefined)
  }

  function report(err: unknown) {
    const problem = toCheckoutProblem(err, items)
    for (const key of staleReferences(err)) void client.invalidateQueries({ queryKey: key })
    if (problem.kind === "zone") {
      const target = problem.giftZone ? 3 : 1
      setStep(target)
      setPopup({ kind: "zone", step: target })
    } else if (problem.kind === "date") {
      if (orderType === "regular") clearSchedule()
      else {
        const name = orderType === "shipping" ? "shipping-date" : "event-date"
        clearDraft(draftKey(scope.owner, checkoutFormName(scope.cart, name)))
        setDraft((current) => ({ ...current, shippingDate: null, eventDate: null }))
      }
      setStep(2)
      setPopup({ kind: "date", beforeLead: problem.beforeLead })
    } else {
      if (problem.kind === "schedule") {
        if (problem.required) setRequiresSchedule(true)
        clearSchedule()
        setStep(2)
      }
      setError(problem.text)
    }
  }

  /** Only a quote that needs no acknowledgement, or that the customer accepted, can enable confirmation. */
  async function priceDraft(
    next: CheckoutDraft, nextStep: number, previousTotal: number | null = lastQuotedTotal.current, forceConsent = false,
  ): Promise<OrderPreview | null> {
    if (!isCurrent()) return null
    setPreview(null)
    try {
      const result = await checkoutApi.preview(buildCheckoutRequest(orderType, items, next))
      if (!isCurrent()) return null
      const consent = requiresPriceConsent(items, result, previousTotal, forceConsent)
      if (consent.required) {
        setPopup({ kind: "price", preview: result, changes: consent.changes, nextStep })
        return null
      }
      lastQuotedTotal.current = result.total_amount
      setPreview(result)
      return result
    } catch (err) {
      if (isCurrent()) report(err)
      return null
    }
  }

  async function submitStep(current: number, patch: Partial<CheckoutDraft>) {
    if (restoring || locked.current || !isCurrent()) return
    setError(null)
    const next = { ...draft, ...patch }
    if (orderType === "regular" && current >= 2 && scheduling === "required" && !next.schedule) {
      setStep(2)
      setError(CHECKOUT_LABELS.errors.SCHEDULING_REQUIRED)
      return
    }
    setDraft(next)
    if ("schedule" in patch) cart.setSchedule(patch.schedule ?? undefined)
    const nextStep = current === 2 && !GIFT_ALLOWED[orderType] ? 4 : current + 1
    if (current === 2 || current === 3) {
      setBusy(true)
      const priced = await priceDraft(next, nextStep)
      setBusy(false)
      if (!priced) return
    }
    setStep(nextStep)
  }

  function edit(target: number) {
    if (restoring || locked.current) return
    setError(null)
    if (target <= 3) setPreview(null)
    setStep(target)
  }

  useEffect(() => {
    if (started.current || !restoring || !restored || !scope.owner) return
    started.current = true
    const owner = scope.owner

    async function restore() {
      if (!restored || !isCurrent()) return
      let address: Address | null = null
      let schedule: CartSchedule | null = null
      let first = false
      let second = false
      if (orderType === "regular") {
        const addresses = await fetchFresh(client, {
          ...QUERY_POLICY.account, queryKey: queryKeys.addresses(owner), staleTime: 0,
          queryFn: ({ signal }) => addressApi.list(signal),
        })
        if (!isCurrent()) return
        address = addresses.find((entry) => String(entry.id) === restored.addressId) ?? null
        if (address && (restored.schedulePicked || cart.schedule || scheduling === "required")) {
          const productIds = items.map((item) => item.productId)
          const availability = await fetchFresh(client, {
            ...QUERY_POLICY.availability, queryKey: queryKeys.availability(productIds), staleTime: 0,
            queryFn: ({ signal }) => checkoutApi.availability(productIds, signal),
          })
          if (!isCurrent()) return
          schedule = availableSchedule(cart.schedule ?? null, availability)
          if (!schedule) clearSchedule()
        }
        first = Boolean(address)
        second = (!restored.schedulePicked && scheduling !== "required" && !cart.schedule) || (scheduling !== "unavailable" && Boolean(schedule))
      }
      const forms = restoredForms(
        orderType, restored, useCartStore.getState().shippingCountryId ?? undefined,
        address ? String(address.delivery_zone_id) : null,
      )
      if (orderType === "shipping") {
        first = Boolean(forms.shippingInfo)
        second = Boolean(forms.shippingDate)
      } else if (orderType === "event") {
        first = Boolean(forms.eventInfo)
        second = Boolean(forms.eventDate)
      }
      const giftDone = !restored.giftSelected || forms.gift !== null
      const methods = first && second && giftDone && restored.step === 5 && restored.paymentId
        ? await fetchFresh(client, {
          ...QUERY_POLICY.reference, queryKey: queryKeys.paymentMethods, staleTime: 0,
          queryFn: ({ signal }) => checkoutApi.paymentMethods(signal),
        })
        : []
      if (!isCurrent()) return
      const paymentMethod = methods.find((entry) => entry.is_active && String(entry.id) === restored.paymentId) ?? null
      const next: CheckoutDraft = {
        ...EMPTY_DRAFT,
        address,
        schedule,
        paymentMethod,
        shippingInfo: forms.shippingInfo ?? draft.shippingInfo,
        shippingDate: forms.shippingDate,
        eventInfo: forms.eventInfo,
        eventDate: forms.eventDate,
        gift: forms.gift,
      }
      const target = restoredCheckoutStep(orderType, restored, { first, second, gift: giftDone, payment: Boolean(paymentMethod) })
      setDraft(next)
      if (target >= 3) {
        setStep(2)
        const fresh = await priceDraft(next, target, restored.quotedTotal)
        if (!fresh) return
      }
      setStep(target)
    }

    void restore().catch((err) => {
      if (isCurrent()) report(err)
    }).finally(() => setRestoring(false))
  })

  useEffect(() => {
    if (!restoring && !placed.current && isCurrent()) {
      writeDraft(savedKey, saveCheckoutDraft(scope.cart, step, draft, lastQuotedTotal.current))
    }
  }, [restoring, draft, step, preview, scope, savedKey, isCurrent])

  async function confirm() {
    const method = draft.paymentMethod
    if (step !== 5 || restoring || !preview || !method || locked.current || !isCurrent()) return
    setError(null)
    setBusy(true)
    try {
      const fresh = await priceDraft(draft, 5, preview.total_amount)
      if (!fresh || !isCurrent()) return
      const order = await checkoutApi.createOrder({
        ...buildCheckoutRequest(orderType, items, draft),
        payment_method_id: String(method.id),
        expected_total_amount: fresh.total_amount,
      })
      if (!isCurrent()) return
      placed.current = true
      clearDraftGroup(scope.owner, "checkout.")
      onPlaced(order, draft)
      cart.clear()
      void client.invalidateQueries({ queryKey: queryKeys.orders.lists(scope.owner) })
      void client.invalidateQueries({ queryKey: queryKeys.products })
      void refreshNotifications(client, scope.owner, "unread")
    } catch (err) {
      if (!isCurrent()) return
      const apiError = toApiError(err)
      if (apiError.code === "PRICE_CHANGED") {
        await priceDraft(draft, 5, null, true)
      } else {
        setPreview(null)
        if (apiError.status === 0 || apiError.status >= 500) setError(CHECKOUT_LABELS.errors.maybePlaced)
        else report(apiError)
      }
    } finally {
      setBusy(false)
    }
  }

  function acceptPrices() {
    if (popup?.kind !== "price" || locked.current || !isCurrent()) return
    cart.updatePrices(Object.fromEntries(popup.preview.items.map((item) => [String(item.product_id), item.unit_price])))
    lastQuotedTotal.current = popup.preview.total_amount
    setPreview(popup.preview)
    setStep(popup.nextStep)
    setPopup(null)
  }

  function closePopup() {
    if (popup?.kind === "price") setStep(2)
    setPopup(null)
  }

  function fixPopup() {
    if (popup?.kind === "zone") edit(popup.step)
    if (popup?.kind === "date") edit(2)
    setPopup(null)
  }

  return {
    step,
    draft,
    preview,
    scheduling,
    popup,
    error,
    busy: busy || restoring,
    canConfirm: step === 5 && preview !== null && draft.paymentMethod !== null,
    submitStep,
    edit,
    confirm,
    acceptPrices,
    fixPopup,
    closePopup,
    showDatePopup: () => setPopup({ kind: "date", beforeLead: true }),
    setDraft: (patch: Partial<CheckoutDraft>) => setDraft((current) => ({ ...current, ...patch })),
  }
}

export type Checkout = ReturnType<typeof useCheckout>
