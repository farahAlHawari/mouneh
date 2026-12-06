import { isAxiosError } from "axios"
import { Link, Navigate, useLocation, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/shared/Container"
import { Breadcrumb } from "@/components/shared/product-detail/Breadcrumb"
import { DetailSummary } from "@/components/shared/product-detail/DetailSummary"
import { ProductGallery } from "@/components/shared/product-detail/ProductGallery"
import { PurchasePanel } from "@/components/shared/product-detail/PurchasePanel"
import { RelatedProducts } from "@/components/shared/product-detail/RelatedProducts"
import { StatusMessage } from "@/components/shared/StatusMessage"
import { apiErrorMessage } from "@/api/contract"
import { useCatalogProduct } from "@/features/products/api"
import { ROUTES } from "@/lib/routes"
import { getCatalogImageName } from "@/shared/motion/catalog-image"
import { toDetail } from "./mappers"
import { useRelatedProducts } from "./useRelatedProducts"

export function ProductDetailPage() {
  const { productId = "" } = useParams()
  const { state } = useLocation()
  const query = useCatalogProduct(productId)
  const related = useRelatedProducts(query.data)
  if (!query.data) {
    if (query.isError && isAxiosError(query.error) && query.error.response?.status === 404) {
      return (
        <Container className="py-8">
          <div role="alert" className="rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70">
            <p>هذا المنتج غير موجود أو لم يعد متاحاً.</p>
            <Button asChild className="mt-4"><Link to="/products">العودة إلى المنتجات</Link></Button>
          </div>
        </Container>
      )
    }
    return (
      <Container className={query.isPending ? "min-h-svh py-8" : "py-8"}>
        <StatusMessage onRetry={query.isError ? () => void query.refetch() : undefined}>
          {query.isError ? apiErrorMessage(query.error) : "جاري تحميل المنتج…"}
        </StatusMessage>
      </Container>
    )
  }
  if (query.data.is_box) return <Navigate to={ROUTES.box(query.data.id)} replace />
  const product = toDetail(query.data)

  return (
    <Container className="flex flex-col gap-10 py-8 md:py-10">
      <Breadcrumb
        items={[
          { label: "الرئيسية", to: "/" },
          { label: "المنتجات", to: "/products" },
          { label: product.category.label, to: product.category.href },
          { label: product.name },
        ]}
      />

      <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-10">
        <DetailSummary item={product} className="order-2 lg:order-1">
          <PurchasePanel
            key={query.data.id}
            price={product.price}
            unit={product.unit}
            product={query.data}
          />
        </DetailSummary>

        <div className="order-1 lg:order-2">
          <ProductGallery
            key={query.data.id}
            images={product.images}
            imageTransitionName={getCatalogImageName(state, "product", query.data.id, product.images[0]?.src)}
          />
        </div>
      </div>

      <RelatedProducts
        title={`منتجات أخرى من ${product.grandma.name}`}
        products={related.data ?? []}
      />
    </Container>
  )
}
