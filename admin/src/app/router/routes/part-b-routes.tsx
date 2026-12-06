/**
 * @routes partBRoutes
 * @feature app
 * @purpose Route registration for Part B sections: orders (+ details), customers (+ profile),
 *          boxes and categories / seasons (sub-pages under «المنتجات»), and the Super Admin pages.
 * @rules - Owned by Part B. A page replaces the under-construction index in its task.
 *        - Scheduled / event / shipping / gift orders are filters on the single orders table
 *          (concept §15), not separate routes.
 *        - Order details need only `orders.view` (Swagger GET /admin/orders/{id}).
 *        - Every page is lazy (lazyPage): its code loads when the page is first opened.
 * @uses sectionRoute, getSidebarItem, ROUTES, orders / admins pages
 * @used-by router.tsx
 */
import type { RouteObject } from "react-router-dom"

import { getSidebarItem } from "@/app/config/sidebar-config"
import { appLabels } from "@/app/labels"
import { ROUTES } from "@/app/router/paths"
import type { RouteHandle } from "@/app/router/route-handle"
import { lazyPage, sectionRoute } from "@/app/router/route-helpers"

const titles = appLabels.routeTitles

export const partBRoutes: RouteObject[] = [
  sectionRoute(getSidebarItem(ROUTES.orders), [
    { index: true, ...lazyPage(() => import("@/features/orders/pages/OrdersPage").then((m) => m.OrdersPage)) },
    {
      path: ROUTES.orderDetails,
      ...lazyPage(() => import("@/features/orders/pages/OrderDetailsPage").then((m) => m.OrderDetailsPage)),
      handle: { title: titles.orderDetails } satisfies RouteHandle,
    },
  ]),
  sectionRoute(getSidebarItem(ROUTES.customers), [
    { index: true, ...lazyPage(() => import("@/features/customers/pages/CustomersPage").then((m) => m.CustomersPage)) },
    {
      path: ROUTES.customerDetails,
      ...lazyPage(() => import("@/features/customers/pages/CustomerProfilePage").then((m) => m.CustomerProfilePage)),
      handle: { title: titles.customerDetails } satisfies RouteHandle,
    },
  ]),

  // Sub-pages under «المنتجات» (sidebar children): guard + title from their sidebar item.
  sectionRoute(getSidebarItem(ROUTES.taxonomy), [{ index: true, ...lazyPage(() => import("@/features/taxonomy/pages/TaxonomyPage").then((m) => m.TaxonomyPage)) }]),
  sectionRoute(getSidebarItem(ROUTES.boxes), [{ index: true, ...lazyPage(() => import("@/features/boxes/pages/BoxesPage").then((m) => m.BoxesPage)) }]),

  // Super Admin only (concept §13)
  sectionRoute(getSidebarItem(ROUTES.admins), [{ index: true, ...lazyPage(() => import("@/features/admins/pages/AdminsPage").then((m) => m.AdminsPage)) }]),
  sectionRoute(getSidebarItem(ROUTES.activityLog), [{ index: true, ...lazyPage(() => import("@/features/admins/activity-log/pages/ActivityLogPage").then((m) => m.ActivityLogPage)) }]),
]
