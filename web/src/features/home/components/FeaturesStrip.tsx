/**
 * @component FeaturesStrip
 * @purpose شريط المميزات الرملي تحت الهيرو مباشرة (من إيدين جداتنا، رسالة صوتية، مونة موسمية، توصيل وشحن).
 * @rules النصوص من data.ts (FEATURES) حسب Figma.
 * @used-by HomePage
 */
import { Container } from "@/components/shared/Container"
import { FEATURES } from "../data"

export function FeaturesStrip() {
    return (
        <section aria-label="مميزات مونة" className="bg-brand-sand py-8 max-sm:py-6 xl:py-11">
        <Container className="max-w-328.75">
            <ul className="grid grid-cols-2 gap-6 max-sm:gap-x-2 lg:grid-cols-4 xl:grid-cols-[1fr_1fr_1fr_1.12fr] xl:gap-8 min-[1400px]:gap-12">
            {FEATURES.map((feature) => (
                <li key={feature.id} className="flex items-start gap-3 max-sm:flex-col max-sm:items-center max-sm:gap-1 max-sm:text-center max-sm:nth-[-n+2]:order-1 xl:gap-5">
                <div aria-hidden="true" className="flex h-14.25 w-14.75 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-brand-sand bg-neutral-50 max-sm:size-[42px] max-sm:rounded-[12px]">
                    {feature.icon && (
                    <img
                    src={feature.icon}
                    alt=""
                    loading="lazy"
                    className={feature.id === "seasonal" ? "w-22 max-w-none shrink-0 max-sm:w-20" : "size-8.25 object-contain"}
                    />
                    )}
                </div>
                <div className="space-y-0.5 max-sm:font-sans max-sm:tracking-normal min-[1400px]:whitespace-nowrap">
                    <h3 className="text-base leading-6.25 font-light text-brand-ink max-sm:text-sm/none max-sm:font-normal xl:text-xl">
                    {feature.title}
                    </h3>
                    <p className="text-sm leading-5 font-light text-[#5c473e] max-sm:text-xs/none xl:text-base">
                    {feature.description}
                    </p>
                </div>
                </li>
            ))}
            </ul>
        </Container>
        </section>
    )
}
