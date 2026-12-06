/**
 * @page ProductsPage
 * @feature products
 * @purpose Products list with search, filters, paging and status / edit actions.
 * @rules The page title is h2 (the only h1 is the SiteHeader title); product name links are at least 24px tall
 *        (a11y pass 2026-12-06).
 * @uses DataTable, ProductDisplay, ProductStatusDialog
 * @used-by part-a-routes.tsx
 */
import { EyeIcon, PackageIcon, PencilIcon, PlusIcon, SearchXIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"

import { productDetailsPath, productEditPath, ROUTES } from "@/app/router/paths"
import { Button } from "@/components/ui/button"
import { ProductAvailabilityBadge, ProductChannelsBadges, ProductPhoto, ProductStatusBadge } from "@/features/products/components/ProductDisplay"
import { ProductStatusDialog } from "@/features/products/components/ProductStatusDialog"
import { parseAvailability, parseProductStatus, useProductFiltersLookups, useProductPermissions, useProducts } from "@/features/products/hooks/useProducts"
import { availabilityLabels, productLabels as L, statusActions, statusLabels } from "@/features/products/labels"
import type { Product, ProductStatus } from "@/features/products/types/product.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { DataTableRowActions, type RowAction } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { PAGE_SIZES } from "@/shared/hooks/useListParams"
import { formatAmount } from "@/shared/lib/format/number"
import { parseId } from "@/shared/lib/url/param-parsers"

const column = createDataTableColumnHelper<Product>()
const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({ value, label }))
const availabilityOptions = Object.entries(availabilityLabels).map(([value, label]) => ({ value, label }))
const statuses: ProductStatus[] = ["active", "hidden", "draft"]

export function ProductsPage() {
  const { canCreate, canEdit, canPublish } = useProductPermissions()
  const list = useProducts()
  const { categories, grandmas } = useProductFiltersLookups()
  const navigate = useNavigate()
  const { search } = useLocation()
  const [confirmation, setConfirmation] = useState<{ product: Product; status: ProductStatus } | null>(null)

  const columns = useMemo(() => column.columns([
    column.accessor("name", {
      header: L.name,
      cell: ({ row: { original: product } }) => (
        <div className="flex min-w-48 items-center gap-3">
          <ProductPhoto src={product.images[0]?.image_url} alt="" className="size-10" />
          <Link
            to={{ pathname: productDetailsPath(product.id), search }}
            className="inline-flex min-h-6 min-w-6 max-w-56 items-center whitespace-normal font-semibold wrap-break-word text-primary underline-offset-4 hover:underline"
          >
            {product.name}
          </Link>
        </div>
      ),
    }),
    column.accessor((product) => product.category.name, { id: "category", header: L.category }),
    column.accessor((product) => product.grandma.name, { id: "grandma", header: L.grandma }),
    column.accessor((product) => product.season?.name ?? "—", { id: "season", header: L.season }),
    column.accessor("price", {
      header: L.price,
      cell: ({ row: { original: product } }) => (
        <div className="flex flex-col">
          <bdi>{formatAmount(product.price)}</bdi>
          <span className="text-xs text-muted-foreground">{product.sale_unit}</span>
        </div>
      ),
    }),
    column.accessor("stock", { header: L.stock, cell: ({ getValue }) => <bdi>{getValue() ?? "—"}</bdi> }),
    column.accessor("availability", {
      header: L.availability,
      cell: ({ getValue }) => <ProductAvailabilityBadge availability={getValue()} />,
    }),
    column.accessor("status", {
      header: L.status,
      cell: ({ getValue }) => <ProductStatusBadge status={getValue()} />,
    }),
    column.accessor("channels", {
      header: L.salesChannels,
      cell: ({ getValue }) => <ProductChannelsBadges channels={getValue()} />,
    }),
    column.display({
      id: "actions",
      header: () => <span className="sr-only">{L.actions}</span>,
      cell: ({ row: { original: product } }) => {
        const actions: RowAction[] = [{
          label: L.view,
          icon: EyeIcon,
          onSelect: () => navigate({ pathname: productDetailsPath(product.id), search }),
        }]
        if (canEdit) {
          actions.push({
            label: L.edit,
            icon: PencilIcon,
            onSelect: () => navigate({ pathname: productEditPath(product.id), search }),
          })
        }
        if (canPublish) {
          for (const status of statuses) {
            if (product.status === status) continue
            actions.push({
              label: statusActions[status],
              destructive: status === "hidden",
              onSelect: () => setConfirmation({ product, status }),
            })
          }
        }
        return <DataTableRowActions actions={actions} />
      },
    }),
  ]), [canEdit, canPublish, navigate, search])

  const meta = list.data?.meta
  const lookupErrors = [categories, grandmas].filter((lookup) => lookup.error)
  const filters = (
    <>
      <DataTableFilterSelect
        label={L.category}
        value={list.query.category_id}
        options={(categories.data ?? []).map(({ id, name }) => ({ value: id, label: name }))}
        allLabel={L.all}
        onChange={(value) => list.updateFilters({ category_id: value ? parseId(value) : undefined })}
      />
      <DataTableFilterSelect
        label={L.grandma}
        value={list.query.grandma_id}
        options={(grandmas.data ?? []).map(({ id, name }) => ({ value: id, label: name }))}
        allLabel={L.all}
        onChange={(value) => list.updateFilters({ grandma_id: value ? parseId(value) : undefined })}
      />
      <DataTableFilterSelect
        label={L.status}
        value={list.query.status}
        options={statusOptions}
        allLabel={L.all}
        onChange={(value) => list.updateFilters({ status: value ? parseProductStatus(value) : undefined })}
      />
      <DataTableFilterSelect
        label={L.availability}
        value={list.query.availability}
        options={availabilityOptions}
        allLabel={L.all}
        onChange={(value) => list.updateFilters({ availability: value ? parseAvailability(value) : undefined })}
      />
    </>
  )

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5 p-4 md:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold md:text-2xl">{L.title}</h2>
          <p className="text-sm text-muted-foreground">{L.description}</p>
        </div>
        {canCreate && (
          <Button asChild>
            <Link to={{ pathname: ROUTES.productNew, search }}><PlusIcon />{L.new}</Link>
          </Button>
        )}
      </header>

      {lookupErrors.length > 0 && (
        <ErrorState
          title={L.filtersError}
          description={lookupErrors[0]?.error?.message}
          onRetry={() => lookupErrors.forEach((lookup) => lookup.refetch())}
          isRetrying={lookupErrors.some((lookup) => lookup.isRetrying)}
        />
      )}
      <DataTable
        columns={columns}
        data={list.data?.data ?? []}
        getRowId={(product) => product.id}
        isLoading={list.isLoading}
        isFetching={list.isFetching}
        error={list.error}
        onRetry={list.refetch}
        isRetrying={list.isRetrying}
        emptyIcon={list.hasFilters ? SearchXIcon : PackageIcon}
        emptyTitle={list.hasFilters ? L.noMatches : L.empty}
        emptyDescription={list.hasFilters ? L.noMatchesHelp : undefined}
        search={{ ...list.search, placeholder: L.search }}
        filters={filters}
        pagination={meta && {
          page: list.query.page,
          pageSize: list.query.limit,
          total: meta.total,
          onPageChange: list.setPage,
          onPageSizeChange: list.setLimit,
          pageSizeOptions: PAGE_SIZES,
        }}
      />

      {confirmation && canPublish && (
        <ProductStatusDialog {...confirmation} onClose={() => setConfirmation(null)} />
      )}
    </div>
  )
}
