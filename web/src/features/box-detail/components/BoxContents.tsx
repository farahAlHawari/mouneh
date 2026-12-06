import type { BoxItem } from "../data"
import { Archive } from "lucide-react"
import { cn } from "@/lib/utils"
import { Link } from "react-router-dom"

type BoxContentsProps = {
  items: readonly BoxItem[]
  layout?: "box" | "subscription"
}

export function BoxContents({ items, layout = "box" }: BoxContentsProps) {
  const subscription = layout === "subscription"

  return (
    <section
      aria-labelledby="box-contents-title"
      className={cn(
        "border",
        subscription
          ? "rounded-lg border-[#dfceb2] bg-brand-cream px-[18px] py-[17px]"
          : "rounded-xl border-brand-sand bg-brand-sand/30 p-4"
      )}
    >
      <h2
        id="box-contents-title"
        className={cn("font-bold text-brand-burgundy", subscription ? "text-2xl leading-none" : "text-base")}
      >
        {subscription ? "محتويات صندوق الاشتراك" : "محتويات الصندوق"}
      </h2>

      <ul className="mt-3">
        {items.map((item) => (
          <li
            key={item.id}
            className={cn(
              "flex items-center gap-3 border-b border-brand-sand py-2 last:border-b-0 last:pb-0",
              subscription && "py-[7px]"
            )}
          >
            {item.image ? (
              <img
                src={item.image}
                alt=""
                loading="lazy"
                className={cn("shrink-0 rounded-md object-cover", subscription ? "h-[41px] w-16" : "h-8 w-11")}
              />
            ) : (
              <span aria-hidden="true" className={cn("grid shrink-0 place-items-center rounded-md border border-brand-sand bg-brand-cream text-brand-olive", subscription ? "h-[41px] w-16" : "h-8 w-11")}>
                <Archive className={cn(subscription ? "size-5" : "size-4")} strokeWidth={1.5} />
              </span>
            )}
            <span className={cn("flex-1 font-cocon font-bold text-[#382B24]", subscription ? "text-base" : "text-[11.8px] leading-[27.2px]")}>
              {item.href ? <Link to={item.href} className="hover:underline">{item.name}</Link> : item.name}
            </span>
            {item.quantity != null && <span className={cn("font-cocon text-[#67594D]", subscription ? "text-base font-light" : "text-[13.3px] leading-[23.8px] font-normal")}>
              {item.quantity}
            </span>}
          </li>
        ))}
      </ul>
    </section>
  )
}
/**
 * @component BoxContents
 * @feature box-detail
 * @purpose Render the contents and quantities of a box or subscription box.
 * @rules Preserve links and quantities; missing item images use a reserved placeholder.
 * @used-by BoxDetailPage and SubscriptionDetailPage
 */
