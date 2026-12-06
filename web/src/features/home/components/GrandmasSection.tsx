/**
 * @component GrandmasSection
 * @purpose قسم «تعرف على جداتنا» (4 كروت + عرض الكل) وتحته جدة الشهر.
 * @rules العنوان «تعرف على جداتنا» بكل المقاسات (Figma). ما بيطلع إذا ما في جدات.
 * @used-by HomePage
 */
import { Container } from "@/components/shared/Container"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { StatusMessage } from "@/components/shared/StatusMessage"
import { useHomeGrandmas } from "../api"
import { GrandmaCard } from "./GrandmaCard"
import { GrandmaOfTheMonth } from "./GrandmaOfTheMonth"
import { SectionMoreLink } from "./SectionMoreLink"

export function GrandmasSection() {
    const { data: grandmas = [], isPending, isError, refetch } = useHomeGrandmas()

    if (!isPending && !isError && grandmas.length === 0) return null

    return (
        <section aria-labelledby="grandmas-title">
        <Container className="max-w-[1376px]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                <SectionTitle id="grandmas-title" className="max-sm:text-xl/6 max-sm:font-bold">
                    تعرف على جداتنا
                </SectionTitle>
                <SectionMoreLink to="/grandmas" />
            </div>

            <div className="mt-6 max-sm:mt-4 xl:mt-[35px]">
            {isPending ? (
                <StatusMessage>جاري تحميل الجدّات...</StatusMessage>
            ) : isError ? (
                <StatusMessage onRetry={() => refetch()}>
                صار خطأ أثناء تحميل الجدّات.
                </StatusMessage>
            ) : (
                <ul className="grid grid-cols-2 gap-5 max-sm:gap-x-3 max-sm:gap-y-4 lg:grid-cols-4">
                {grandmas.map((grandma) => (
                    <li key={grandma.id}>
                    <GrandmaCard grandma={grandma} />
                    </li>
                ))}
                </ul>
            )}
            </div>

            <GrandmaOfTheMonth />
        </Container>
        </section>
    )
}
