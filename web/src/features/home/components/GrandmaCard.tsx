/**
 * @component GrandmaCard
 * @feature home
 * @purpose Grandma card with portrait, details and profile link.
 * @rules Use the Figma portrait crop and frame without changing card behavior or motion.
 * @used-by GrandmasSection
 */
import { Link } from "react-router-dom"
import { Rating } from "@/components/shared/Rating"
import { Button } from "@/components/ui/button"
import type { GrandmaCardData } from "@/features/grandmas/types"
import { ASSETS } from "@/lib/assets"
import { ROUTES } from "@/lib/routes"

type GrandmaCardProps = {
  grandma: GrandmaCardData
}

export function GrandmaCard({ grandma }: GrandmaCardProps) {
  const href = ROUTES.grandma(grandma.id)

  return (
    <article className="flex h-full flex-col rounded-2xl border border-[#d9c9b5] bg-brand-cream p-4 transition-all duration-200 hover:-translate-y-1 hover:border-brand-burgundy/30 hover:shadow-lg hover:shadow-brand-ink/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0 max-sm:px-2.5 max-sm:py-3 xl:min-h-[430px] xl:justify-center">
      <img
        src={grandma.image ?? ASSETS.grandmaIcon}
        alt=""
        loading="lazy"
        className="mx-auto size-[138.67px] max-w-none shrink-0 rounded-full border-[4.78px] border-[#CBB48E] object-cover object-[50%_20%]"
      />

      <h3 className="mt-4 text-2xl leading-[29px] font-bold text-brand-ink max-sm:mt-3 max-sm:text-base/5">
        {grandma.name}
      </h3>
      {grandma.description && (
        <p className="mt-2 text-lg leading-6 font-light text-[#766357] max-sm:text-xs/[15px] max-sm:wrap-break-word">
          {grandma.description}
        </p>
      )}

      {(grandma.rating !== null || grandma.productsCount !== undefined) && (
        <div className="mt-4 flex items-center justify-between border-t border-brand-sand pt-3 text-lg leading-6 max-sm:mt-2 max-sm:pt-2.5 max-sm:text-xs/4">
          {grandma.rating !== null ? (
            <Rating
              value={grandma.rating}
              starPosition="left"
              className="font-normal text-brand-burgundy"
            />
          ) : (
            <span />
          )}
          {grandma.productsCount !== undefined && (
            <span className="font-light text-[#766357]">
              {grandma.productsCount} منتج
            </span>
          )}
        </div>
      )}

      <Button
        asChild
        className="mt-4 h-10 w-full cursor-pointer rounded-lg text-xl! leading-none! font-bold! text-[#fbfbfb]! max-sm:mt-3 max-sm:h-6 max-sm:text-xs! xl:h-[50px]"
      >
        <Link to={href}>تعرّف عليها</Link>
      </Button>
    </article>
  )
}
