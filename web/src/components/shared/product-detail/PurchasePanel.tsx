import { useState } from "react"
import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { cn } from "@/lib/utils"
import type { Schemas } from "@/api/contract"
import { useAddToCart } from "@/shared/cart"
import { useFormatPrice } from "@/features/checkout/useFormatPrice"
import {
  CHANNEL_LABELS,
  CHANNEL_ORDER,
  isPurchasable,
  type ChannelAvailability,
  type OrderChannel,
} from "./detail"

const MAX_QUANTITY = 99

const ACTIONS: Record<OrderChannel, { label: string; primary: boolean }> = {
  regular: { label: "أضف إلى السلة", primary: true },
  shipping: { label: "اطلب للشحن", primary: false },
  events: { label: "اطلب للمناسبات", primary: false },
}

type PurchasePanelProps = {
  price: number
  unit: string
  product: Schemas["Product"]
}

export function PurchasePanel({ price, unit, product }: PurchasePanelProps) {
  const formatPrice = useFormatPrice()
  const channels: ChannelAvailability = {
    regular: product.channels?.regular === true,
    shipping: product.channels?.shipping === true,
    events: product.channels?.event === true,
  }
  const [quantity, setQuantity] = useState(1)
  const [selectedChannel, setChannel] = useState<OrderChannel>()
  const channel = selectedChannel && channels[selectedChannel]
    ? selectedChannel
    : CHANNEL_ORDER.find((item) => channels[item])
  const canPurchase = isPurchasable(product)
  const actions = channel ? [channel] : []
  if (product.is_box && canPurchase && channels.shipping && channel !== "shipping") {
    actions.push("shipping")
  }
  const { add, busy } = useAddToCart()

  return (
    <div className="flex flex-col gap-4">
      <section
        aria-labelledby="channels-title"
        className="rounded-xl border border-brand-sand bg-brand-sand/40 p-4"
      >
        <h2
          id="channels-title"
          className="text-xl leading-none font-normal text-brand-olive"
        >
          قنوات الطلب
        </h2>
        <ul className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          {CHANNEL_ORDER.map((item) => {
            const enabled = channels[item]
            const selected = channel === item
            return (
              <li key={item}>
                <button
                  type="button"
                  disabled={!enabled}
                  aria-pressed={selected}
                  onClick={() => setChannel(item)}
                  className={cn(
                    "flex h-full w-full flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-base leading-none font-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-olive/50 sm:px-3",
                    selected
                      ? "cursor-pointer bg-brand-olive text-white"
                      : enabled
                        ? "cursor-pointer bg-brand-ink/20 text-brand-ink/70 hover:bg-brand-ink/30"
                        : "cursor-not-allowed bg-neutral-200 text-neutral-600"
                  )}
                >
                  {CHANNEL_LABELS[item]}
                  {!enabled && <span className="text-xs">غير متاح</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {/* الكمية والمجموع */}
      <section
        aria-label="الكمية وإضافة الطلب"
        className="rounded-xl border border-brand-sand bg-brand-sand/30 p-5"
      >
        <div className="flex items-center justify-between gap-4">
          <span
            id="quantity-label"
            className="text-xl leading-none font-normal text-brand-ink"
          >
            الكمية{unit ? ` — ${unit}` : ""}
          </span>

          <div
            role="group"
            aria-labelledby="quantity-label"
            className="flex items-center gap-3 rounded-lg border border-brand-sand bg-white/70 px-2 py-1"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="زيادة الكمية"
              disabled={quantity >= MAX_QUANTITY}
              onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
              className="cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus />
            </Button>
            <span
              aria-live="polite"
              className="min-w-6 text-center text-base text-brand-ink tabular-nums"
            >
              {quantity}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="إنقاص الكمية"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus />
            </Button>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="text-sm text-brand-ink">المجموع</span>
          <span className="text-xl font-bold text-brand-burgundy">
            {formatPrice(price * quantity)}
          </span>
        </div>

        {actions.map((item) => {
          const action = ACTIONS[item]
          return (
            <Button
              key={item}
              type="button"
              variant={action.primary ? "default" : "outline"}
              disabled={!canPurchase}
              aria-busy={busy}
              onClick={() => void add(String(product.id), { quantity, orderType: item === "events" ? "event" : item })}
              className={cn(
                "mt-4 h-11 w-full cursor-pointer rounded-lg text-xl leading-none font-bold transition-all",
                action.primary
                  ? PRIMARY_BUTTON_HOVER
                  : "border-brand-burgundy bg-transparent text-brand-burgundy hover:bg-brand-burgundy hover:text-white hover:shadow-md"
              )}
            >
              {product.is_box && !canPurchase && item === "shipping" ? "غير متوفر" : action.label}
            </Button>
          )
        })}
      </section>
    </div>
  )
}
/**
 * @component PurchasePanel
 * @feature product-detail
 * @purpose Quantity, total and channel purchase actions.
 * @rules Preserve cart contract and channel logic; format the sale unit once without duplicate parentheses.
 * @used-by ProductDetailPage and BoxDetailPage
 */
