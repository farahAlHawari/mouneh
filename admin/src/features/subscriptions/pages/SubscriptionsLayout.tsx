/**
 * @component SubscriptionsLayout, SubscriptionIndex
 * @feature subscriptions
 * @purpose Subscriptions section frame: title, the section's page tabs (by permission) and the current page.
 * @rules Tabs are routes (NavLink). Look: the shared FilterBar (website FilterTabs), like every bar in the
 *        dashboard (restyle only, 2026-12-05, approved by Farah). SubscriptionIndex sends an admin without
 *        subscriptions.view to the deliveries page.
 * @used-by part-a-routes
 * @a11y The title is h2: the only h1 on a dashboard page is the SiteHeader title (2026-12-06).
 */
import type { ReactNode } from "react"
import { Navigate, Outlet } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { ROUTES } from "@/app/router/paths"
import { subscriptionLabels as L } from "@/features/subscriptions/labels"
import { FilterBar } from "@/shared/components/filter-bar/FilterBar"
import { usePermission } from "@/shared/hooks/usePermission"

const links = [
  { route: ROUTES.subscriptions, label: L.subscriptions, permission: PERMISSIONS.subscriptionsView, end: true },
  { route: ROUTES.subscriptionPlans, label: L.plans, permission: PERMISSIONS.subscriptionsView },
  { route: ROUTES.subscriptionDeliveries, label: L.deliveries, permission: PERMISSIONS.subscriptionsViewDeliveries },
  { route: ROUTES.subscriptionCancellations, label: L.cancellations, permission: PERMISSIONS.subscriptionsView },
]

export function SubscriptionsLayout() {
  const { can } = usePermission()
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5 p-4 md:p-6">
      <header className="space-y-3">
        <h2 className="text-xl font-bold text-primary md:text-2xl">{L.title}</h2>
        <FilterBar
          label={L.title}
          items={links
            .filter(({ permission }) => can(permission))
            .map(({ route, label, end }) => ({ id: route, to: route, label, end }))}
        />
      </header>
      <Outlet />
    </div>
  )
}

export function SubscriptionIndex({ children }: { children: ReactNode }) {
  const { can } = usePermission()
  return can(PERMISSIONS.subscriptionsView) ? children : <Navigate to={ROUTES.subscriptionDeliveries} replace />
}
