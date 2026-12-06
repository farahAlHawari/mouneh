/**
 * @component RouteLoading
 * @feature app
 * @purpose Shown while a lazy page's code loads on the first visit (HydrateFallback of lazyPage).
 * @rules Fills the content area so the layout does not jump; later navigations keep the current page until the next
 *        one is ready (React Router lazy routes).
 * @used-by route-helpers lazyPage
 */
import { Loader2Icon } from "lucide-react"

import { appLabels } from "@/app/labels"

export function RouteLoading() {
  return (
    <div role="status" className="grid min-h-[50svh] place-items-center text-muted-foreground">
      <Loader2Icon className="size-6 animate-spin" aria-hidden="true" />
      <span className="sr-only">{appLabels.routeLoading}</span>
    </div>
  )
}
