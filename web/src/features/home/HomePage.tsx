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
      {/* باقي الصفحة بتطلع فوق الهيرو المثبّت وهو عم يختفي (الحركة العكسية في HeroSection) */}
      <div className="relative z-10 -mt-[12vh] flex flex-col gap-[35px] rounded-t-[36px] bg-brand-paper pt-[45px] pb-10 shadow-[0_-20px_50px_rgb(43_26_20/0.18)] max-md:-mt-6 max-md:rounded-t-[24px] max-sm:gap-6 max-sm:pt-8 max-sm:pb-6 xl:gap-[75px] xl:pt-[75px] xl:pb-[51px]">
      <FeaturesStrip />
      <CategoriesSection />
      <BestSellersSection />
      <GiftCtaSection />
      <GrandmasSection />
      <PromoBanners />
      <SeasonBoxesSection />
      </div>
    </div>
  )
}
