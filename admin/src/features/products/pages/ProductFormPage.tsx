/**
 * @page ProductFormPage
 * @feature products
 * @purpose Add / edit a product page (routes /admin/products/new and /admin/products/:id/edit) around ProductForm.
 * @rules The page title is h2: the only h1 is the SiteHeader title (a11y pass 2026-12-06).
 * @uses ProductForm, product hooks
 * @used-by part-a-routes.tsx
 */
import { ArrowRightIcon } from "lucide-react"
import { useEffect, useRef } from "react"
import { Link, useLocation, useNavigate, useParams } from "react-router-dom"

import { AccessDeniedPage } from "@/app/pages/AccessDeniedPage"
import { productDetailsPath, ROUTES } from "@/app/router/paths"
import { Button } from "@/components/ui/button"
import { ProductForm } from "@/features/products/components/ProductForm"
import { ProductImages } from "@/features/products/components/ProductImages"
import { useProduct, useProductPermissions, useSaveProduct } from "@/features/products/hooks/useProducts"
import { productLabels as L } from "@/features/products/labels"
import type { Product, ProductInput } from "@/features/products/types/product.types"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { parseId } from "@/shared/lib/url/param-parsers"

function ProductEditor({ product }: { product: Product | null }) {
  const { canPriceStock, canPublish } = useProductPermissions()
  const save = useSaveProduct(product?.id)
  const { search } = useLocation()
  const navigate = useNavigate()
  const mounted = useRef(false)
  const cancelPath = product ? productDetailsPath(product.id) : ROUTES.products

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  async function submit(input: ProductInput, updatedAt?: string) {
    const saved = await save.run({ input, updatedAt })
    if (mounted.current) navigate({ pathname: productDetailsPath(saved.id), search }, { replace: true })
  }

  return (
    <>
      <header className="space-y-1">
        <h2 className="text-xl font-semibold md:text-2xl">{product ? L.edit : L.new}</h2>
        <p className="text-sm text-muted-foreground">{product ? product.name : L.images.newHint}</p>
      </header>
      <ProductForm
        product={product}
        canPriceStock={canPriceStock}
        canPublish={canPublish}
        onSave={submit}
        onCancel={() => navigate({ pathname: cancelPath, search })}
      />
      {product && <ProductImages product={product} canEdit />}
    </>
  )
}

function EditProduct({ id }: { id: string }) {
  const query = useProduct(id, true)
  if (query.error) {
    return <ErrorState kind={query.error.kind} description={query.error.message} onRetry={query.refetch} isRetrying={query.isRetrying} />
  }
  return query.data ? <ProductEditor product={query.data} /> : <LoadingState />
}

export function ProductFormPage({ mode }: { mode: "create" | "edit" }) {
  const { canCreate, canEdit } = useProductPermissions()
  const { search } = useLocation()
  const { productId } = useParams()
  const id = parseId(productId ?? "")

  if (mode === "create" ? !canCreate : !canEdit) return <AccessDeniedPage />

  return (
    <div className="mx-auto flex w-full max-w-5xl min-w-0 flex-1 flex-col gap-4 p-4 md:p-6">
      <Button asChild variant="outline" size="sm" className="self-start">
        <Link to={{ pathname: ROUTES.products, search }}><ArrowRightIcon />{L.back}</Link>
      </Button>
      {mode === "create" ? <ProductEditor key="create" product={null} /> : id ? (
        <EditProduct key={id} id={id} />
      ) : (
        <ErrorState description={L.unavailableRecord} />
      )}
    </div>
  )
}
