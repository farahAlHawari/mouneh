/**
 * @component PromoBanners
 * @purpose بانرين الشحن الخارجي (خمري، خريطة) والمناسبات (كريمي، سفرة) جنب بعض بالرئيسية.
 * @rules الكرتين بنفس الطول (Figma): بيتمددوا مع صف الـ grid، وبالموبايل نفس الحد الأدنى.
 * @used-by HomePage
 */
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/shared/Container"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { ASSETS } from "@/lib/assets"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { cn } from "@/lib/utils"
import { EVENTS_BANNER, SHIPPING_BANNER } from "../data"

function BannerCopy({
  banner,
  titleId,
  theme,
}: {
  banner: typeof SHIPPING_BANNER | typeof EVENTS_BANNER
  titleId: string
  theme: "shipping" | "events"
}) {
  const isShipping = theme === "shipping"

  return (
    <div className={cn("w-full min-w-0 max-w-[369.23px] text-start", !isShipping && "xl:self-start xl:pt-[38px] xl:pb-[45px]")}>
      <span className={cn(
        "inline-flex h-7 max-w-full items-center justify-center rounded-[60px] px-2 py-1 text-base/none font-normal max-sm:h-[23px] max-sm:px-1.5 max-sm:text-xs/none max-sm:whitespace-nowrap",
        // Preserve the events banner spacing when its badge changes from two lines to one.
        isShipping
          ? "w-[108px] bg-brand-sand/15 text-brand-sand max-sm:w-[85px]"
          : "w-[155px] min-w-max bg-brand-burgundy/15 whitespace-nowrap text-brand-burgundy max-sm:w-[120px] sm:max-xl:align-[-0.5lh] xl:flex xl:justify-start xl:gap-3 xl:text-right",
      )}>
        {"desktopBadge" in banner ? (
          <>
            <span className="xl:hidden">{banner.badge}</span>
            <span className="hidden xl:block">{banner.desktopBadge}</span>
          </>
        ) : banner.badge}
      </span>
      <SectionTitle
        as="h3"
        id={titleId}
        className={cn("mt-8 scroll-mt-28 max-sm:mt-2.5 max-sm:text-lg/none", isShipping ? "text-brand-cream max-sm:text-[#FAFAFA]" : "text-brand-burgundy xl:text-[30px]/none")}
      >
        {banner.title}
      </SectionTitle>
      <p className={cn(
        "mt-6 text-[22.15px] leading-none font-light max-sm:mt-2.5 max-sm:text-right max-sm:text-xs/[15px]",
        isShipping ? "text-brand-cream xl:mt-[35px]" : "text-[#5c473e] xl:mt-[15px] xl:leading-tight",
      )}>
        {banner.description}
      </p>
      <Button
        asChild
        className={cn(
          "mt-6 h-[45.23px] w-[168px] max-w-full rounded-lg border-0 px-[22.15px] py-[11.08px] text-[18.46px]! leading-none! font-light! max-sm:mt-3.5 max-sm:h-8 max-sm:w-[138px] max-sm:rounded-[10px] max-sm:px-2 max-sm:text-xs! max-sm:font-normal!",
          isShipping
            ? "bg-brand-cream text-brand-ink hover:bg-brand-sand"
            : cn("bg-brand-burgundy text-brand-cream xl:h-10 xl:w-[169px] xl:gap-2.5 xl:rounded-[10px] xl:px-6 xl:py-2 xl:text-center xl:text-base! xl:font-normal! xl:text-[#FAFAFA]", PRIMARY_BUTTON_HOVER),
        )}
      >
        <Link to={banner.href}>{banner.buttonLabel}</Link>
      </Button>
    </div>
  )
}

function ShippingBanner() {
  return (
    <article
      aria-labelledby="shipping-banner-title"
      className="flex flex-col items-center gap-6 rounded-2xl bg-brand-burgundy px-6 py-8 max-sm:order-2 max-sm:grid max-sm:min-h-[164px] max-sm:grid-cols-[minmax(0,1fr)_min(30%,108px)] max-sm:gap-3 max-sm:px-4 max-sm:py-2.5 sm:flex-row sm:justify-between xl:min-h-[311px] xl:gap-[25.85px] xl:px-[26.77px] xl:py-10"
    >
      <BannerCopy banner={SHIPPING_BANNER} titleId="shipping-banner-title" theme="shipping" />

      {/* خريطة الشحن: النقاط داخل دائرة، والمسارات والمدن فوقها بدون قص */}
      <div
        aria-hidden="true"
        className="relative aspect-square w-40 shrink-0 max-sm:w-full sm:w-[35%] sm:max-w-[212.31px]"
      >
        <div className="absolute inset-0 overflow-hidden bg-white/10 [clip-path:circle(50%)]">
          <img
            src={ASSETS.shippingDots}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        </div>
        <img
          src={ASSETS.shippingRoutes}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-contain"
        />
      </div>
    </article>
  )
}

function EventsBanner() {
  return (
    <article
      aria-labelledby="events-banner-title"
      className="flex flex-col items-center gap-6 rounded-2xl border border-brand-burgundy bg-brand-cream px-6 py-8 max-sm:grid max-sm:min-h-[164px] max-sm:grid-cols-[minmax(0,1fr)_min(30%,108px)] max-sm:gap-3 max-sm:px-3.5 max-sm:py-2.5 sm:flex-row sm:justify-between xl:min-h-[311px] xl:gap-[25px] xl:px-[14px] xl:py-0"
    >
      <BannerCopy banner={EVENTS_BANNER} titleId="events-banner-title" theme="events" />
      <img
        src={ASSETS.hospitalityTable}
        alt=""
        width={236}
        height={199}
        loading="lazy"
        className="h-auto w-40 shrink-0 object-contain max-sm:w-full sm:w-[37.4%] sm:max-w-[235.18px] xl:w-[min(236px,calc(100%-370px))] xl:max-w-none"
      />
    </article>
  )
}

export function PromoBanners() {
    return (
        <section aria-label="الشحن الخارجي والمناسبات" className="font-sans tracking-normal">
        <Container className="grid max-w-[1401px] gap-[17px] max-sm:gap-6 max-sm:px-2.5 lg:grid-cols-2">
            <ShippingBanner />
            <EventsBanner />
        </Container>
        </section>
    )
}
