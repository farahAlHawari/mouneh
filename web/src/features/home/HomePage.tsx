/**
 * @component HomePage
 * @purpose الصفحة الرئيسية حسب Figma «الصفحة الرئيسية» (الهيرو الخمري): هيرو، مميزات، تصنيفات، الأكثر طلباً، هدية،
 *          جداتنا، الشحن والمناسبات، صناديق الموسم.
 * @motion - باقي الصفحة بتطلع فوق الهيرو المثبّت وهو عم يختفي (الحركة العكسية في HeroSection).
 *         - شريط المميزات لازق تحت الهيرو مباشرة (Figma)، والزوايا المدوّرة للطبقة بتقصّه.
 *         - كل قسم بيطلع شوي شوي مع السكرول (shared/motion/Reveal)، والكروت جوّاته وحدة ورا التانية.
 *           prefers-reduced-motion: كله ظاهر بلا حركة.
 * @used-by app/router (/)
 */
import { Reveal } from "@/shared/motion/Reveal"
import { BestSellersSection } from "./components/BestSellersSection"
import { CategoriesSection } from "./components/CategoriesSection"
import { FeaturesStrip } from "./components/FeaturesStrip"
import { GiftCtaSection } from "./components/GiftCtaSection"
import { GrandmasSection } from "./components/GrandmasSection"
import { HeroSection } from "./components/HeroSection"
import { PromoBanners } from "./components/PromoBanners"
import { SeasonBoxesSection } from "./components/SeasonBoxesSection"

export function HomePage() {
  return (
    <div className="bg-brand-burgundy">
      <HeroSection />
      <div className="relative z-10 -mt-[12vh] flex flex-col gap-[35px] overflow-clip rounded-t-[36px] bg-brand-paper pb-10 shadow-[0_-20px_50px_rgb(43_26_20/0.18)] max-md:-mt-6 max-md:rounded-t-[24px] max-sm:gap-6 max-sm:pb-6 xl:gap-[75px] xl:pb-[51px]">
        <Reveal variant="items" items="li" step={110}>
          <FeaturesStrip />
        </Reveal>
        <Reveal items="li" step={120}>
          <CategoriesSection />
        </Reveal>
        <Reveal items="li">
          <BestSellersSection />
        </Reveal>
        <Reveal variant="zoom">
          <GiftCtaSection />
        </Reveal>
        <Reveal items="ul > li, article">
          <GrandmasSection />
        </Reveal>
        <Reveal items="article">
          <PromoBanners />
        </Reveal>
        <Reveal items="li">
          <SeasonBoxesSection />
        </Reveal>
      </div>
    </div>
  )
}
