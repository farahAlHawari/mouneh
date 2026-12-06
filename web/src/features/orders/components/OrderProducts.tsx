/**
 * @component OrderProducts
 * @feature orders
 * @purpose The products of an order (picture, name, quantity, line total) and its totals (subtotal, fee, total).
 * @rules Pictures load behind a sand block (ProductThumb). The fee label follows the order type (shipping / delivery).
 * @used-by OrderDetailsPage
 * @spec Figma «تفاصيل طلبي»
 */
import { ShoppingBag } from "lucide-react"
import { formatMoney } from "@/shared/lib/format"
import type { Id, Order } from "@/shared/types/api"
import { DETAILS_LABELS as L } from "../labels"
import { ProductThumb } from "./ProductThumb"
import { SectionTitle } from "./SectionTitle"

export function OrderProducts({ order, images }: { order: Order; images: Record<Id, string | undefined> }) {
  return (
    <section className="rounded-[20px] border border-(--b-stroke) bg-brand-cream p-[18px]">
      <SectionTitle icon={ShoppingBag} large>
        {L.products(order.items.length)}
      </SectionTitle>
      <ul className="mt-3">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-2.5 border-b border-brand-sand py-3">
            <ProductThumb src={images[item.product_id]} />
            <div className="min-w-0 flex-1">
              <p className="text-base leading-tight font-light">{item.product_name}</p>
              <span className="mt-2 inline-block rounded-[6px] bg-brand-olive/15 px-2 py-1 text-xs leading-none font-light text-brand-olive">
                × {item.quantity}
              </span>
            </div>
            <span className="text-base leading-none font-bold whitespace-nowrap text-brand-burgundy">
              {formatMoney(item.unit_price * item.quantity)}
            </span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 flex flex-col gap-4 text-sm">
        <Total label={L.subtotal} value={formatMoney(order.subtotal)} />
        <Total label={order.order_type === "shipping" ? L.shippingFee : L.deliveryFee} value={formatMoney(order.fee_amount)} />
        <div className="flex min-h-11 items-center justify-between gap-3 rounded-[10px] bg-brand-olive/18 px-3 text-base font-bold text-brand-burgundy">
          <dt>{L.total}</dt>
          <dd className="whitespace-nowrap">{formatMoney(order.total_amount)}</dd>
        </div>
      </dl>
    </section>
  )
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="font-light text-(--b-text-subtle)">{label}</dt>
      <dd className="font-normal whitespace-nowrap">{value}</dd>
    </div>
  )
}
