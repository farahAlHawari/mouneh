/**
 * @routes partARoutes
 * @feature app (integration point — Contract 8)
 * @purpose Registration point for Part A sections inside the shared dashboard router.
 * @rules - OWNED BY PART A. Part B created this file only as the agreed integration point
 *          and does not change Part A entries afterwards.
 *        - Part A registers its pages by passing children to `sectionRoute`, e.g.
 *            sectionRoute(getSidebarItem(ROUTES.products), [
 *              { index: true, ...lazyPage(() => import("@/features/products/pages/ProductsPage").then((m) => m.ProductsPage)) },
 *              { path: "/admin/products/:productId", ...lazyPage(() => import("@/features/products/pages/ProductDetailsPage").then((m) => m.ProductDetailsPage)) },
 *            ])
 *          The guard and title come from the sidebar item, so protection stays consistent.
 *        - Paths are PROVISIONAL (ROUTES in paths.ts) until Part A confirms them.
 *        - 2026-11-29 (work split): customers, categories/seasons and boxes moved to Part B, so
 *          Part B removed those three entries here (only change to this file; Part A informed).
 *        - Contract C5: link to a customer's orders with `customerOrdersPath(customerId)`.
 *        - 2026-12-06 (coach review, approved by Farah): every page is lazy (lazyPage) so the dashboard is not one
 *          1.1MB bundle; the entries and their guards are otherwise unchanged.
 * @uses sectionRoute, getSidebarItem, ROUTES
 * @used-by router.tsx
 */
import type { RouteObject } from "react-router-dom"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { getSidebarItem } from "@/app/config/sidebar-config"
import { RequirePermission } from "@/app/router/guards/RequirePermission"
import { RouteLoading } from "@/app/components/RouteLoading"
import { ROUTES } from "@/app/router/paths"
import { lazyPage, sectionRoute } from "@/app/router/route-helpers"
import { productLabels } from "@/features/products/labels"
import { subscriptionLabels } from "@/features/subscriptions/labels"

export const partARoutes: RouteObject[] = [
  sectionRoute(getSidebarItem(ROUTES.products), [
    { index: true, ...lazyPage(() => import("@/features/products/pages/ProductsPage").then((m) => m.ProductsPage)) },
    { path: ROUTES.productNew, lazy: async () => {
      const { ProductFormPage } = await import("@/features/products/pages/ProductFormPage")
      return { element: <ProductFormPage mode="create" /> }
    }, HydrateFallback: RouteLoading, handle: { title: productLabels.new } },
    { path: ROUTES.productEdit, lazy: async () => {
      const { ProductFormPage } = await import("@/features/products/pages/ProductFormPage")
      return { element: <ProductFormPage mode="edit" /> }
    }, HydrateFallback: RouteLoading, handle: { title: productLabels.edit } },
    { path: ROUTES.productDetails, ...lazyPage(() => import("@/features/products/pages/ProductDetailsPage").then((m) => m.ProductDetailsPage)), handle: { title: productLabels.details } },
  ]),
  sectionRoute(getSidebarItem(ROUTES.grandmas), [{ index: true, ...lazyPage(() => import("@/features/grandmas/pages/GrandmasPage").then((m) => m.GrandmasPage)) }]),
  sectionRoute(getSidebarItem(ROUTES.subscriptions), [{
    ...lazyPage(() => import("@/features/subscriptions/pages/SubscriptionsLayout").then((m) => m.SubscriptionsLayout)),
    children: [
      { index: true, lazy: async () => {
        const [{ SubscriptionIndex }, { CustomerSubscriptionsPage }] = await Promise.all([import("@/features/subscriptions/pages/SubscriptionsLayout"), import("@/features/subscriptions/pages/CustomerSubscriptionsPage")])
        return { element: <SubscriptionIndex><CustomerSubscriptionsPage /></SubscriptionIndex> }
      }, HydrateFallback: RouteLoading },
      {
        element: <RequirePermission requirement={{ requiredPermission: PERMISSIONS.subscriptionsView }} />,
        children: [
          { path: ROUTES.subscriptionPlans, ...lazyPage(() => import("@/features/subscriptions/pages/SubscriptionPlansPage").then((m) => m.SubscriptionPlansPage)), handle: { title: subscriptionLabels.plans } },
          { path: ROUTES.subscriptionCancellations, ...lazyPage(() => import("@/features/subscriptions/pages/SubscriptionCancellationsPage").then((m) => m.SubscriptionCancellationsPage)), handle: { title: subscriptionLabels.cancellations } },
          { path: ROUTES.subscriptionDetails, ...lazyPage(() => import("@/features/subscriptions/pages/SubscriptionDetailsPage").then((m) => m.SubscriptionDetailsPage)), handle: { title: subscriptionLabels.record.detail } },
        ],
      },
      {
        element: <RequirePermission requirement={{ requiredPermission: PERMISSIONS.subscriptionsViewDeliveries }} />,
        children: [
          { path: ROUTES.subscriptionDeliveries, ...lazyPage(() => import("@/features/subscriptions/pages/SubscriptionDeliveriesPage").then((m) => m.SubscriptionDeliveriesPage)), handle: { title: subscriptionLabels.deliveries } },
        ],
      },
    ],
  }]),
  sectionRoute(getSidebarItem(ROUTES.reports), [{
    element: <RequirePermission requirement={{ requiredPermission: PERMISSIONS.reportsGrandmaDues }} />,
    children: [{ index: true, ...lazyPage(() => import("@/features/reports/pages/GrandmaDuesReportPage").then((m) => m.GrandmaDuesReportPage)) }],
  }]),
]
