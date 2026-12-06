import { CHECKOUT_STEPS } from "@/features/subscriptions/data"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"

export function SubscriptionStepper({ currentStep }: { currentStep: 1 | 2 }) {
  const isPayment = currentStep === 2

  return (
    <div className={cn(
      "relative isolate flex min-h-[106px] w-full items-center",
      isPayment ? "max-w-[700px]" : "max-w-[625px] sm:ps-7",
    )}>
      <img src={ASSETS.subscriptionSteps} alt="" width={540} height={138} className="absolute inset-y-0 end-0 -z-10 hidden h-full w-[300px] rounded-2xl object-fill sm:block" />
      <ol aria-label="خطوات إتمام الاشتراك" className={cn("flex w-full items-start", isPayment ? "max-w-[440px]" : "max-w-[390px]")}>
        {CHECKOUT_STEPS.map((label, index) => {
          const number = index + 1
          const current = number === currentStep
          const completed = number < currentStep
          return (
            <li
              key={label}
              aria-current={current ? "step" : undefined}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-1.5 text-center text-[#796b5e] aria-[current=step]:text-brand-burgundy",
                isPayment ? "text-sm leading-5 sm:text-lg" : "text-[13px] aria-[current=step]:font-bold",
                completed && "text-brand-olive",
              )}
            >
              {index > 0 && <span aria-hidden="true" className={cn(
                "absolute top-[17px] h-px",
                isPayment ? "-start-[16.5%] w-[33%] bg-[#e6d8c0]" : "-start-[18%] w-[36%] bg-[#bba78f]",
              )} />}
              <span className={cn(
                "grid size-[34px] place-items-center rounded-lg",
                isPayment ? "text-xl" : "text-[17px]",
                current && "bg-brand-burgundy text-white",
                current && !isPayment && "font-bold",
                completed && "bg-brand-olive text-white",
                !current && !completed && "border border-[#bba78f] bg-brand-paper",
              )}>{number}</span>
              {isPayment && number === 3 ? "تفعيل الاشتراك" : label}
              {completed && <span className="sr-only">مكتملة</span>}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
/**
 * @component SubscriptionStepper
 * @feature subscriptions
 * @purpose Shared two/three-step checkout progress indicator.
 * @rules Reserve layout space for the ornament and preserve existing states and transitions.
 * @used-by SubscriptionCheckoutPage
 */
