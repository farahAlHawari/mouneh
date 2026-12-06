import { useState } from "react"
import { Link, Navigate, useParams } from "react-router-dom"
import { CalendarDays, CircleCheckBig, Info, Package } from "lucide-react"
import { Container } from "@/components/shared/Container"
import { Breadcrumb } from "@/components/shared/product-detail/Breadcrumb"
import { Button } from "@/components/ui/button"
import { useFormatPrice } from "@/features/checkout/useFormatPrice"
import { BoxContents } from "@/features/box-detail/components/BoxContents"
import { useBoxContents } from "@/features/box-detail/mappers"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { ROUTES } from "@/lib/routes"
import { isNotFound } from "@/features/grandma-detail/api"
import { useSubscriptionPlan } from "@/features/subscriptions/api"
import { SubscriptionLoading } from "@/features/subscriptions/components/SubscriptionLoading"
import type { SubscriptionPlanView } from "@/features/subscriptions/types"

const benefits = [
  "مونة بيتية محضّرة بأيدي جداتنا",
  "تشكيلة متنوعة من المونة",
  "توصيل منتظم إلى باب بيتك",
  "طعم شامي أصيل",
]
export function SubscriptionDetailPage() {
  const { planId = "" } = useParams()
  const { data: plan, error, isPending, refetch } = useSubscriptionPlan(planId)

  if (!planId) return <Navigate to={ROUTES.subscriptions} replace />
  if (isNotFound(error)) {
    return (
      <Container className="py-8">
        <div role="alert" className="rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70">
          <p>خطة الاشتراك غير موجودة أو لم تعد متاحة.</p>
          <Button asChild className="mt-4"><Link to={ROUTES.subscriptions}>العودة إلى الاشتراكات</Link></Button>
        </div>
      </Container>
    )
  }
  if (!plan) {
    return (
      <div className={isPending ? "min-h-svh" : undefined}>
        <SubscriptionLoading pending={isPending} retry={() => refetch()} />
      </div>
    )
  }

  return <SubscriptionDetailPageContent key={plan.id} plan={plan} />
}

function SubscriptionDetailPageContent({ plan }: { plan: SubscriptionPlanView }) {
  const formatPrice = useFormatPrice()
  const contents = useBoxContents(plan.contents)
  const [imageOrder, setImageOrder] = useState<number[]>()
  const order = imageOrder?.length === plan.gallery.length ? imageOrder : plan.gallery.map((_, index) => index)
  const [mainImage, ...thumbnails] = order.map((index) => plan.gallery[index])
  const facts = [
    { icon: CalendarDays, label: "مدة الاشتراك", value: plan.duration },
    { icon: Package, label: "عدد التسليمات", value: plan.deliveriesLabel },
  ]

  function selectImage(index: number) {
    const next = [...order]
    next[0] = order[index]
    next[index] = order[0]
    setImageOrder(next)
  }

  return (
    <div dir="rtl" className="min-h-full bg-brand-paper font-sans text-brand-ink">
      <Container className="max-w-[1388px] py-5 sm:pb-8">
        <Breadcrumb items={[
          { label: "الرئيسية", to: ROUTES.home },
          { label: "الاشتراكات", to: ROUTES.subscriptions },
          { label: plan.name },
        ]} />

        <div className="mt-7 grid items-start gap-8 lg:grid-cols-[620.5fr_651.5fr] lg:gap-12">
          <section aria-labelledby="subscription-plan-title" className="grid justify-items-start gap-4">
            <p className="flex h-[30px] w-[122px] items-center rounded-lg bg-brand-sand px-[14px] py-[5px] text-[16px] leading-none font-light whitespace-nowrap text-brand-burgundy">
              {plan.badge}
            </p>
            <h1 id="subscription-plan-title" className="mt-2 text-[36px] leading-none font-bold text-[#39271e]">
              {plan.name}
            </h1>
            <div className="mt-2 flex items-center gap-3 text-2xl leading-none font-bold text-[#5c473e]">
              {plan.grandma.avatar && <img src={plan.grandma.avatar} alt="" className="size-[58px] rounded-lg border border-[#dfceb2] object-cover" />}
              <p>من مطبخ تيتة {plan.grandma.name}</p>
            </div>
            <p className="mt-1 text-[32px] leading-none font-bold text-brand-burgundy">{formatPrice(plan.price)}</p>
            <p className="mt-1 text-base leading-none font-light text-[#5c473e]">
              {plan.description}
            </p>
            <dl className="grid w-full grid-cols-2 gap-2">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex min-h-[82px] flex-col items-center justify-center gap-1 rounded-lg border border-[#dfceb2] bg-brand-cream p-2 text-center leading-none">
                  <Icon aria-hidden="true" className="size-6 text-brand-olive" />
                  <dt className="font-bold text-brand-olive">{label}</dt>
                  <dd className="font-light">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="flex min-h-[54px] w-full items-center gap-2 rounded-lg bg-brand-sand px-4 py-3 text-lg leading-none font-light text-[#5c473e]">
              <Info aria-hidden="true" className="size-[18px] shrink-0 text-brand-ink" />
              <span><span className="me-2 text-brand-ink">ملاحظة:</span> الأسعار لا تشمل رسوم التوصيل.</span>
            </p>
            <Button asChild={plan.available} disabled={!plan.available}
              className={`h-[50px] w-full rounded-lg bg-brand-burgundy px-6 text-xl leading-none font-bold text-[#fbfbfb] ${PRIMARY_BUTTON_HOVER}`}>
              {plan.available ? <Link to={ROUTES.subscriptionCheckout(plan.id)}>اشترك الآن</Link> : "الخطة غير متاحة حالياً"}
            </Button>
          </section>

          {mainImage && <div className="grid gap-4">
            <img src={mainImage.src} alt={mainImage.alt} fetchPriority="high" className="aspect-4/3 w-full rounded-xl object-cover" />
            {thumbnails.length > 0 && <ul className="grid grid-cols-3 gap-3.5">
              {thumbnails.map((image, index) => (
                <li key={index}>
                  <button
                    type="button"
                    aria-label={`عرض صورة ${image.alt}`}
                    onClick={() => selectImage(index + 1)}
                    className="block aspect-[7/5] w-full cursor-pointer overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-burgundy"
                  >
                    <img src={image.src} alt="" className="size-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>}
          </div>}
        </div>

        <div className="mt-8 grid gap-5 lg:mt-11 lg:grid-cols-[minmax(0,1fr)_284px]">
          {contents.length > 0 && <BoxContents items={contents} layout="subscription" />}
          <aside aria-labelledby="subscription-benefits-title" className="relative isolate min-h-[350px] overflow-hidden rounded-lg border border-[#dfceb2] bg-brand-cream px-7 pt-[17px] pb-[126px]">
            <h2 id="subscription-benefits-title" className="text-2xl leading-none font-bold text-brand-burgundy">مزايا الاشتراك</h2>
            <ul className="mt-5 grid gap-5 text-lg leading-tight font-light text-[#5c473e]">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <CircleCheckBig aria-hidden="true" className="size-5 shrink-0 text-brand-olive" />
                  {benefit}
                </li>
              ))}
            </ul>
            <img src="/images/subscription-basket.webp" alt="" width={228} height={152} loading="lazy" decoding="async" className="pointer-events-none absolute bottom-2.5 left-2 -z-10 opacity-75" />
          </aside>
        </div>
      </Container>
    </div>
  )
}
