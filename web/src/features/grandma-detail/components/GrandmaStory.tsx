import type { GrandmaDetail } from "../data"
import { AudioStory } from "./AudioStory"

type GrandmaStoryProps = {
  grandma: GrandmaDetail
}

export function GrandmaStory({ grandma }: GrandmaStoryProps) {
  return (
    <div className="flex flex-col gap-6 p-6 lg:p-8">
      {grandma.story && (
        <section aria-labelledby="story-title">
          <h2
            id="story-title"
            className="text-2xl leading-none font-normal text-brand-burgundy"
          >
            حكاياتها
          </h2>
          <p className="mt-4 text-xl leading-8 font-light text-[#766357]">
            {grandma.story}
          </p>
        </section>
      )}

      {grandma.audio.length > 0
        ? grandma.audio.map((audio) => <AudioStory key={audio.uuid} name={grandma.name} audio={audio} />)
        : <AudioStory name={grandma.name} />}

      {grandma.recipes.length > 0 && (
        <section aria-labelledby="recipes-title">
          <h2
            id="recipes-title"
            className="text-2xl leading-none font-normal text-brand-burgundy"
          >
            أشهر وصفاتها
          </h2>

          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {grandma.recipes.map((recipe) => (
              <li
                key={recipe.id}
                className="flex min-h-[112px] h-full flex-col items-center justify-center rounded-xl bg-brand-olive px-3 py-4 text-center"
              >
                <span className="text-xl leading-tight font-light wrap-break-word text-brand-sand sm:text-2xl">
                  {recipe.title}
                </span>
                {recipe.description && <p className="mt-2 text-sm text-brand-sand">{recipe.description}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
/**
 * @component GrandmaStory
 * @feature grandma-detail
 * @purpose Story, voice, and featured recipes for a grandma.
 * @rules Keep existing content and use a responsive aligned recipe grid.
 * @used-by GrandmaProfileHero
 */
