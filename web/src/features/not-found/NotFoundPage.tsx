/**
 * @page NotFoundPage
 * @feature shared-navigation
 * @purpose Display a real Arabic 404 experience for unknown routes.
 * @used-by router wildcard
 * @rules RTL, existing theme and page transitions; preserve auth routes.
 */
import { ArrowLeft, PackageSearch } from "lucide-react"
import { Link } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  return (
    <Container className="grid min-h-[calc(100svh-511px)] place-items-center py-16 text-center">
      <section aria-labelledby="not-found-title" className="max-w-xl">
        <PackageSearch aria-hidden="true" className="mx-auto size-16 text-brand-burgundy" strokeWidth={1.4} />
        <p className="mt-5 text-lg font-bold text-brand-olive" dir="ltr">404</p>
        <h1 id="not-found-title" className="mt-2 text-3xl leading-tight font-bold text-brand-burgundy sm:text-4xl">
          الصفحة غير موجودة
        </h1>
        <p className="mt-4 text-lg leading-8 font-light text-[#766357]">
          يبدو أن هذه الصفحة تغيّبت عن المونة. يمكنك العودة للرئيسية أو تصفح منتجاتنا.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild className="h-12 rounded-lg bg-brand-burgundy px-6 text-brand-cream hover:bg-brand-burgundy/90">
            <Link to="/">
              العودة إلى الرئيسية
              <ArrowLeft aria-hidden="true" className="ms-2 size-5" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-12 rounded-lg border-brand-burgundy text-brand-burgundy hover:bg-brand-sand">
            <Link to="/products">تصفح المنتجات</Link>
          </Button>
        </div>
      </section>
    </Container>
  )
}
