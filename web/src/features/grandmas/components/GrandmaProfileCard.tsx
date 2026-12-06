/**
 * @component GrandmaProfileCard
 * @feature grandmas
 * @purpose Profile card for the grandma catalogue.
 * @rules Use the Figma portrait crop and frame; preserve content and existing hover motion.
 * @used-by GrandmasPage
 */
import { Link } from "react-router-dom"
import { Rating } from "@/components/shared/Rating"
import { Button } from "@/components/ui/button"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { ASSETS } from "@/lib/assets"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"
import type { GrandmaCardData } from "../types"

type GrandmaProfileCardProps = {
  grandma: GrandmaCardData
}

export function GrandmaProfileCard({ grandma }: GrandmaProfileCardProps) {
  const href = ROUTES.grandma(grandma.id)

  return (
    <article className="flex h-full flex-col rounded-2xl border border-brand-sand bg-brand-sand/30 p-4 transition-all duration-200 hover:-translate-y-1 hover:border-brand-burgundy/30 hover:shadow-lg hover:shadow-brand-ink/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <img
        src={grandma.image ?? ASSETS.grandmaPortrait}
        alt=""
        loading="lazy"
        className="mx-auto size-[138.67px] max-w-none shrink-0 rounded-full border-[4.78px] border-[#CBB48E] object-cover object-[50%_20%]"
      />

      <h3 className="mt-4 text-2xl leading-none font-bold text-brand-ink">
        {grandma.name}
      </h3>

      <p className="mt-3 text-xl leading-7 font-light text-[#766357]">
        {grandma.description}
      </p>

      <div className="mt-auto pt-4">
        {grandma.rating !== null && (
          <div className="flex items-center border-t border-brand-sand pt-3">
            <Rating
              value={grandma.rating}
              starPosition="left"
              className="text-xl leading-none font-normal text-brand-burgundy"
            />
          </div>
        )}

        <Button
          asChild
          className={cn(
            "mt-4 h-11 w-full cursor-pointer rounded-lg text-xl! leading-none! font-bold! text-[#FBFBFB]!",
            PRIMARY_BUTTON_HOVER
          )}
        >
          <Link to={href}>تعرّف عليها</Link>
        </Button>
      </div>
    </article>
  )
}
