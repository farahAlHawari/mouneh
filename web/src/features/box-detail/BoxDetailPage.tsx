import { isAxiosError } from "axios"
import { Link, Navigate, useLocation, useParams } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { Breadcrumb } from "@/components/shared/product-detail/Breadcrumb"
import { DetailSummary } from "@/components/shared/product-detail/DetailSummary"
import { ProductGallery } from "@/components/shared/product-detail/ProductGallery"
import { PurchasePanel } from "@/components/shared/product-detail/PurchasePanel"
import { RelatedProducts } from "@/components/shared/product-detail/RelatedProducts"
import { StatusMessage } from "@/components/shared/StatusMessage"
import { apiErrorMessage } from "@/api/contract"
import { useCatalogProduct } from "@/features/products/api"
import { toDetail } from "@/features/product-detail/mappers"
import { useRelatedProducts } from "@/features/product-detail/useRelatedProducts"
import { ROUTES } from "@/lib/routes"
import { getCatalogImageName } from "@/shared/motion/catalog-image"
import { BoxContents } from "./components/BoxContents"
import { BoxFacts } from "./components/BoxFacts"
import { Button } from "@/components/ui/button"
import { useBoxContents } from "./mappers"

export function BoxDetailPage() {
  const { boxId = "" } = useParams()
  const { state } = useLocation()
  const query = useCatalogProduct(boxId)
  const related = useRelatedProducts(query.data)
  const contents = useBoxContents(query.data?.box?.items ?? undefined, "box")
  if (!query.data) {
    if (query.isError && isAxiosError(query.error) && query.error.response?.status === 404) {
      return (
        <Container className="py-8">
          <div role="alert" className="rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70">
            <p>هذا الصندوق غير موجود أو لم يعد متاحاً.</p>
            <Button asChild className="mt-4"><Link to={ROUTES.boxes}>العودة إلى الصناديق</Link></Button>
          </div>
        </Container>
      )
    }
    return (
      <Container className={query.isPending ? "min-h-svh py-8" : "py-8"}>
        <StatusMessage onRetry={query.isError ? () => void query.refetch() : undefined}>
          {query.isError ? apiErrorMessage(query.error) : "جاري تحميل الصندوق…"}
        </StatusMessage>
      </Container>
    )
  }
  if (!query.data.is_box) return <Navigate to={ROUTES.product(query.data.id)} replace />
  const box = toDetail(query.data)

  return (
    <Container className="flex max-w-[1440px] flex-col gap-10 py-8 md:py-10">
      <Breadcrumb
        items={[
          { label: "الرئيسية", to: "/" },
          { label: "المنتجات", to: "/products" },
          { label: box.category.label, to: box.category.href },
          { label: box.name },
        ]}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[367fr_423fr] lg:gap-x-11 lg:gap-y-6">
        <DetailSummary
          item={box}
          facts={<BoxFacts facts={box.facts} />}
          className="order-2 lg:col-start-1 lg:row-start-1 lg:row-span-2"
        >
          <PurchasePanel
            key={query.data.id}
            price={box.price}
            unit={box.unit}
            product={query.data}
          />
        </DetailSummary>

        <div className="order-1 lg:col-start-2 lg:row-start-1">
          <ProductGallery
            key={query.data.id}
            images={box.images}
            imageTransitionName={getCatalogImageName(state, "box", query.data.id, box.images[0]?.src)}
            layout="box"
          />
        </div>

        <div className="order-3 lg:col-start-2 lg:row-start-2">
          {contents.length > 0 && <BoxContents items={contents} />}
          {query.data.box?.voice_message && <Link className="mt-2 inline-block text-brand-burgundy underline" to={"/voice-messages/" + encodeURIComponent(query.data.box.voice_message.uuid)}>استمع إلى رسالة الصندوق</Link>}
        </div>
      </div>

      <RelatedProducts
        title={`منتجات أخرى من ${box.grandma.name}`}
        products={related.data ?? []}
      />
    </Container>
  )
}
