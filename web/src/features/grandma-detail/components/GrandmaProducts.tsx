import { useState } from "react"
import { useDebouncedSearch } from "@/shared/lib/useDebouncedSearch"
import { ProductCard } from "@/components/shared/ProductCard"
import { SearchField, productDiscoveryPlaceholder } from "@/components/shared/SearchField"
import { Button } from "@/components/ui/button"
import { useCategories } from "@/features/products/catalog-api"
import { cn } from "@/lib/utils"
import { useGrandmaProducts } from "../api"

type GrandmaProductsProps = {
  grandmaId: string
}

export function GrandmaProducts({ grandmaId }: GrandmaProductsProps) {
  const [selectedId, setCategory] = useState<string>()
  const search = useDebouncedSearch()
  const categories = useCategories()
  const tabs = categories.data ?? []
  const category = tabs.find(({ id }) => String(id) === selectedId) ?? tabs[0]
  const {
    data: products = [],
    isPending,
    isError,
    retry,
    pageEnd,
  } = useGrandmaProducts(grandmaId, category && String(category.id), search.term)

  return (
    <section aria-label="منتجات الجدة" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <div role="group" aria-label="تصنيف المنتجات" className="flex w-full flex-nowrap gap-2 sm:w-auto sm:gap-3">
          {tabs.map((tab) => {
            const selected = tab.id === category?.id
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                    search.submit()
                    setCategory(String(tab.id))
                  }}
                className={cn(
                  "h-12 min-w-0 flex-1 cursor-pointer rounded-lg px-2 text-base leading-none font-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-burgundy/50 sm:h-14 sm:min-w-34.25 sm:flex-none sm:px-8 sm:text-xl",
                  selected
                    ? "bg-brand-burgundy text-white"
                    : "bg-brand-sand text-brand-ink hover:bg-[#e6d5bb]"
                )}
              >
                {tab.name}
              </button>
            )
          })}
        </div>

        <SearchField value={search.value} onChange={search.setValue} onSearch={search.submit} label="بحث عن منتج"
          placeholder={productDiscoveryPlaceholder} className="flex-1 basis-60" />
      </div>

    {categories.isPending || (category && isPending) ? (
            <p role="status" className="rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70">
            {categories.isPending ? "جاري تحميل التصنيفات..." : "جاري تحميل المنتجات..."}
            </p>
        ) : categories.isError || isError ? (
            <div role="alert" className="rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70">
            <p>{categories.isError ? "صار خطأ أثناء تحميل التصنيفات." : "صار خطأ أثناء تحميل المنتجات."}</p>
            <Button type="button" onClick={() => categories.isError ? categories.refetch() : retry()} className="mt-4">
                جرّب مرة ثانية
            </Button>
            </div>
        ) : products.length === 0 ? (
            <p role="status" className="rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70">
              {tabs.length === 0 ? "لا توجد تصنيفات متاحة." : "ما لقينا منتجات مطابقة. جرّب تغيّر التصنيف أو البحث."}
            </p>
        ) : (
        <ul className="grid grid-cols-2 gap-5 max-sm:gap-x-3 max-sm:gap-y-4 lg:grid-cols-4">
            {products.map((product, index) => (
                <li key={product.id} ref={index === products.length - 1 ? pageEnd : undefined}>
                <ProductCard product={product} variant="home" motionSlot={`grandma-${index}`} />
                </li>
            ))}
        </ul>
      )}
    </section>
  )
}
/**
 * @component GrandmaProducts
 * @feature grandma-detail
 * @purpose Category tabs and product search for a grandma.
 * @rules Mobile tabs stay in one row; filtering and API behavior remain unchanged.
 *        Products: 2 compact cards per row on phones (ProductCard variant "home", like the home page), 4 on desktop.
 * @used-by GrandmaDetailPage
 */
