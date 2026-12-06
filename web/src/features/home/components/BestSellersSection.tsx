/**
 * @component BestSellersSection
 * @feature home
 * @purpose Home page best-selling product cards.
 * @rules Keep query, card count and destinations unchanged.
 * @used-by HomePage
 */
import { Container } from "@/components/shared/Container"
import { ProductCard } from "@/components/shared/ProductCard"
import { SectionTitle } from "@/components/shared/SectionTitle"
import { StatusMessage } from "@/components/shared/StatusMessage"
import { useBestSellers } from "../api"
import { SectionMoreLink } from "./SectionMoreLink"

export function BestSellersSection() {
    const { data: products = [], isPending, isError, refetch } = useBestSellers()

    if (!isPending && !isError && products.length === 0) return null

    return (
        <section aria-labelledby="best-sellers-title">
        <Container className="max-w-[1404px]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                <SectionTitle id="best-sellers-title" className="max-sm:text-xl/6 max-sm:font-bold">الأكثر طلباً من عند التيتة</SectionTitle>
                <SectionMoreLink to="/products" />
            </div>

            <div className="mt-6 max-sm:mt-4 xl:mt-[35px]">
            {isPending ? (
                <StatusMessage>جاري تحميل المنتجات...</StatusMessage>
            ) : isError ? (
                <StatusMessage onRetry={() => refetch()}>
                صار خطأ أثناء تحميل المنتجات.
                </StatusMessage>
            ) : (
                <ul className="grid grid-cols-2 gap-4 max-sm:gap-x-3 lg:grid-cols-4 xl:min-h-[418px]">
                {products.map((product, index) => (
                    <li key={product.id}>
                    <ProductCard product={product} variant="home" motionSlot={`best-sellers-${index}`} />
                    </li>
                ))}
                </ul>
            )}
            </div>
        </Container>
        </section>
    )
}
