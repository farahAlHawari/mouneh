/**
 * @module route-helpers
 * @feature app
 * @purpose Small builders so every dashboard section is registered the same way
 *          (access guard + title + children), for both Part B and Part A.
 * @rules - Every section route is wrapped in RequirePermission with the sidebar item's
 *          requirement (hiding a sidebar item is not protection).
 *        - Routes without a page use UnderConstructionPage (no mock data).
 *        - lazyPage: every page is its own chunk, loaded when first opened (coach review 2026-12-05: the dashboard was one
 *          1.1MB bundle, loaded even for the login page).
 * @uses RequirePermission, UnderConstructionPage, RouteHandle
 * @used-by routes/part-b-routes.tsx, routes/part-a-routes.tsx
 */
import type { ComponentType } from "react"
import type { RouteObject } from "react-router-dom"

import { RouteLoading } from "@/app/components/RouteLoading"

import type { SidebarItem } from "@/app/config/sidebar-config"
import { UnderConstructionPage } from "@/app/pages/UnderConstructionPage"
import { RequirePermission } from "@/app/router/guards/RequirePermission"
import type { RouteHandle } from "@/app/router/route-handle"

/** A page loaded on first visit: `{ path, ...lazyPage(() => import("…").then((m) => m.Page)) }`. */
export function lazyPage(load: () => Promise<ComponentType>): Pick<RouteObject, "lazy" | "HydrateFallback"> {
  return {
    lazy: { Component: load },
    HydrateFallback: RouteLoading,
  }
}

/** Index placeholder for a route whose page is not built yet. */
export const underConstructionIndex: RouteObject = {
  index: true,
  element: <UnderConstructionPage />,
}

/** A titled child route that still has no page. */
export function pendingRoute(path: string, title: string): RouteObject {
  return {
    path,
    element: <UnderConstructionPage />,
    handle: { title } satisfies RouteHandle,
  }
}

/**
 * A guarded dashboard section built from its sidebar item.
 * `children` default to the under-construction index until the owning feature adds pages.
 */
export function sectionRoute(item: SidebarItem, children: RouteObject[] = [underConstructionIndex]): RouteObject {
  return {
    path: item.route,
    element: <RequirePermission requirement={item} />,
    handle: { title: item.label } satisfies RouteHandle,
    children,
  }
}
