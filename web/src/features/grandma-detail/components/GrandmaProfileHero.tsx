/**
 * @component GrandmaProfileHero
 * @feature grandma-detail
 * @purpose Grandma portrait, profile facts, story and voice content.
 * @rules Keep image container geometry; tune only crop position to reveal the face.
 * @used-by GrandmaDetailPage
 */
import { ASSETS } from "@/lib/assets"
import type { GrandmaDetail } from "../data"
import { GrandmaStory } from "./GrandmaStory"
import { StarRow } from "./StarRow"

type GrandmaProfileHeroProps = {
  grandma: GrandmaDetail
}

export function GrandmaProfileHero({ grandma }: GrandmaProfileHeroProps) {
  return (
    <section
      aria-labelledby="grandma-name"
      className="grid overflow-hidden rounded-2xl border border-brand-sand bg-brand-sand/30 lg:grid-cols-2"
    >
      <div className="relative isolate flex flex-col justify-center bg-brand-burgundy p-6 sm:p-10">
        <img
          src={ASSETS.profileBg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-10 size-full object-cover"
        />

        <div className="mx-auto flex w-full max-w-105 flex-col gap-4">
          <img
            src={grandma.image ?? ASSETS.grandmaProfile}
            alt={grandma.name}
            fetchPriority="high"
            className="aspect-3/2 w-full rounded-xl object-cover object-top"
          />

          <div className="flex items-end justify-between gap-3">
            <h1
              id="grandma-name"
              className="text-[44.98px] leading-none font-normal text-[#FAFAFA]"
            >
              {grandma.name}
            </h1>
            {grandma.productsCount !== undefined && (
              <span className="shrink-0 rounded-lg bg-[#FAFAFA] px-5 py-1.5 text-[19.99px] leading-none font-light text-brand-olive">
                {grandma.productsCount} منتج
              </span>
            )}
          </div>

          {grandma.rating !== null && (
            <div
              role="img"
              aria-label={`التقييم ${grandma.rating.toFixed(1)} من 5`}
              className="flex items-center gap-2"
            >
              <StarRow />
              <span
                aria-hidden="true"
                className="font-cocon text-[19.99px] leading-[34.99px] font-bold text-[#FAFAFA]"
              >
                {grandma.rating.toFixed(1)}
              </span>
              {grandma.reviewsCount !== undefined && (
                <span
                  aria-hidden="true"
                  className="text-[19.99px] leading-none font-light text-[#FAFAFA]"
                >
                  ({grandma.reviewsCount} تقييم)
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <GrandmaStory grandma={grandma} />
    </section>
  )
}