/**
 * @component GiftCtaSection
 * @purpose بانر الهدية الأخضر «بعيد عن البيت ؟ التيتة مابتنساك» مع صورة التيتة وزر «ابعت هدية لأهلك».
 * @rules العنوان كله كريمي (Figma)، النصوص من data.ts (GIFT_CTA).
 * @used-by HomePage
 */
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/shared/Container"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { ASSETS } from "@/lib/assets"
import { GIFT_CTA } from "../data"

export function GiftCtaSection() {
    return (
        <section
        aria-labelledby="gift-cta-title"
        className="overflow-clip bg-brand-olive text-[#ffffff]"
        >
        <Container className="flex max-w-296.5 flex-col items-center gap-8 py-12 max-sm:flex-col-reverse max-sm:gap-5 max-sm:px-6 max-sm:py-8 max-sm:text-center md:flex-row md:justify-between md:gap-16 xl:min-h-[315px] xl:max-w-[1440px] xl:items-end xl:gap-8 xl:py-0 xl:ps-[min(7.5vw,108px)] xl:pe-0">
            <div className="md:max-w-174.5 xl:min-w-0 xl:pt-8 xl:pb-[38px]">
            <SectionTitle id="gift-cta-title" className="text-brand-cream max-sm:text-center max-sm:text-xl/none max-sm:font-bold xl:text-4xl/none xl:font-bold">
                {GIFT_CTA.title}{" "}<span>{GIFT_CTA.titleHighlight}</span>
            </SectionTitle>
            <p className="mt-6 text-base leading-7 text-brand-cream max-sm:mt-4 max-sm:text-center max-sm:font-sans max-sm:text-sm/[17px] max-sm:font-normal max-sm:tracking-normal xl:mt-5 xl:text-2xl/[30px] xl:font-light">{GIFT_CTA.description}</p>
            <Button
                asChild
                className="mt-6 h-12.25 rounded-lg bg-neutral-50 px-6 text-brand-olive hover:bg-[#fafafa]/90 max-sm:mt-4 max-sm:h-10 max-sm:w-[138px] max-sm:rounded-[10px] max-sm:bg-brand-cream max-sm:text-sm/none max-sm:font-light xl:mt-[31px] xl:w-[159px] xl:rounded-[10px] xl:border-0 xl:bg-brand-cream xl:py-3 xl:text-center xl:text-xl/none xl:font-light xl:transition-colors xl:hover:bg-brand-cream/90"
            >
                <Link className="text-[20px] max-sm:text-sm" to={GIFT_CTA.href}>{GIFT_CTA.buttonLabel}</Link>
            </Button>
            </div>

            <picture className="contents max-sm:relative max-sm:block max-sm:h-28 max-sm:w-full max-sm:overflow-hidden xl:block xl:w-[480px] xl:shrink-0">
                <source className="hidden" media="(min-width: 80rem)" srcSet={ASSETS.grandmaGift} />
                <img
                    src={ASSETS.grandmaIcon}
                    alt=""
                    width={519}
                    height={315}
                    loading="lazy"
                    decoding="async"
                    className="h-40 w-auto object-contain max-sm:absolute max-sm:inset-x-0 max-sm:-top-[23px] max-sm:mx-auto max-sm:h-[174px] md:h-52 xl:h-[315px] xl:w-full"
                />
            </picture>
        </Container>
        </section>
    )
}
