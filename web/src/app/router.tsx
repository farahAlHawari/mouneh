import type { ComponentType } from "react"
import { createBrowserRouter, Navigate, Outlet, replace, ScrollRestoration, type LoaderFunctionArgs, type RouteObject } from "react-router-dom"
import { HomePage } from "@/features/home/HomePage"
import { loadBoxDetail, loadProductDetail } from "@/features/products/route-loaders"
import { MainLayout } from "@/layouts/MainLayout"
import { ROUTES } from "@/lib/routes"
import { GuestOnly } from "@/shared/auth/GuestOnly" // Part B (E4)
import { RequireAuth } from "@/shared/auth/RequireAuth" // Part B (E4)
import { GuestRoute } from "./GuestRoute"
import { RouteLoading } from "./RouteLoading"
import { RouteMotion } from "./RouteMotion"

function lazyPage(load: () => Promise<ComponentType>) {
  return {
    lazy: { Component: load },
    HydrateFallback: RouteLoading,
  }
}

function redirectLegacyOrders({ params: { orderId }, request }: LoaderFunctionArgs) {
  const { search } = new URL(request.url)
  const pathname = orderId ? "/account/orders/" + encodeURIComponent(orderId) : "/account/orders"
  return replace(pathname + search)
}

const routes: RouteObject[] = [
  {
    path: "/",
    element: <MainLayout />,
    children: [
      // Start rendering the home hero without waiting for a route chunk.
      { index: true, element: <HomePage /> },
      { path: ROUTES.about, ...lazyPage(() => import("@/features/about/AboutPage").then((m) => m.AboutPage)) },
      { path: "products", ...lazyPage(() => import("@/features/products/ProductsPage").then((m) => m.ProductsPage)) },
      { path: ROUTES.shipping, ...lazyPage(() => import("@/features/shipping/ShippingPage").then((m) => m.ShippingPage)) },
      { path: "boxes", element: <Navigate to={ROUTES.boxes} replace /> },
      { path: "products/boxes/:boxId", ...lazyPage(loadBoxDetail) },
      { path: "products/:productId", ...lazyPage(loadProductDetail) },
      { path: ROUTES.grandmas, ...lazyPage(() => import("@/features/grandmas/GrandmasPage").then((m) => m.GrandmasPage)) },
      { path: "grandmas/:grandmaId", ...lazyPage(() => import("@/features/grandma-detail/GrandmaDetailPage").then((m) => m.GrandmaDetailPage)) },
      { path: "subscriptions", ...lazyPage(() => import("@/features/subscriptions/SubscriptionsPage").then((m) => m.SubscriptionsPage)) },
      { path: "subscriptions/:planId", ...lazyPage(() => import("@/features/subscriptions/SubscriptionDetailPage").then((m) => m.SubscriptionDetailPage)) },
      { path: "voice-messages/:uuid", ...lazyPage(() => import("@/features/grandma-detail/VoiceMessagePage").then((m) => m.VoiceMessagePage)) },
      {
        path: "orders/:orderId?",
        loader: redirectLegacyOrders,
        Component: RouteLoading,
        HydrateFallback: RouteLoading,
      },
      { path: "*", ...lazyPage(() => import("@/features/not-found/NotFoundPage").then((m) => m.NotFoundPage)) },
      { path: "events", ...lazyPage(() => import("@/features/occasions/OccasionsPage").then((m) => m.OccasionsPage)) },
      { path: "cart", ...lazyPage(() => import("@/features/cart/pages/CartPage").then((m) => m.CartPage)) }, // Part B (E4)
      {
        element: <RequireAuth />, // Part B (E4)
        children: [
          { path: "checkout", ...lazyPage(() => import("@/features/checkout/pages/CheckoutPage").then((m) => m.CheckoutPage)) },
          { path: "checkout/payment-return", ...lazyPage(() => import("@/features/payments/PaymentReturnPage").then((m) => m.PaymentReturnPage)) },
          { path: "subscriptions/:planId/checkout", ...lazyPage(() => import("@/features/subscriptions/SubscriptionCheckoutPage").then((m) => m.SubscriptionCheckoutPage)) },
          { path: ROUTES.subscriptionPayment(":planId"), ...lazyPage(() => import("@/features/subscriptions/SubscriptionPaymentPage").then((m) => m.SubscriptionPaymentPage)) },
        ],
      },
      {
        element: <RequireAuth guest={<GuestRoute />} />, // Part B: visitors see the guest screen, not a redirect
        children: [
          { path: "notifications", ...lazyPage(() => import("@/features/notifications/pages/NotificationsPage").then((m) => m.NotificationsPage)) },
          {
            path: "account",
            ...lazyPage(() => import("@/features/account/components/AccountLayout").then((m) => m.AccountLayout)),
            children: [
              { index: true, ...lazyPage(() => import("@/features/account/pages/ProfilePage").then((m) => m.ProfilePage)) },
              { path: "addresses", ...lazyPage(() => import("@/features/account/pages/AddressesPage").then((m) => m.AddressesPage)) },
              { path: "orders", ...lazyPage(() => import("@/features/orders/pages/OrdersPage").then((m) => m.OrdersPage)) },
              { path: "orders/:orderId", ...lazyPage(() => import("@/features/orders/pages/OrderDetailsPage").then((m) => m.OrderDetailsPage)) },
              { path: "subscriptions", ...lazyPage(() => import("@/features/my-subscriptions/pages/MySubscriptionsPage").then((m) => m.MySubscriptionsPage)) },
              { path: "subscriptions/:subscriptionId", ...lazyPage(() => import("@/features/my-subscriptions/pages/SubscriptionDetailsPage").then((m) => m.SubscriptionDetailsPage)) },
              { path: "notifications", element: <Navigate to="/notifications" replace /> },
            ],
          },
        ],
      },
    ],
  },
  // Auth pages render their own shell, outside MainLayout.
  {
    element: <GuestOnly />, // logged-in customers are redirected away from these two
    children: [
      { path: "/login", ...lazyPage(() => import("@/features/auth/pages/LoginPage").then((m) => m.LoginPage)) },
      { path: "/register", ...lazyPage(() => import("@/features/auth/pages/RegisterPage").then((m) => m.RegisterPage)) },
    ],
  },
  { path: "/forgot-password", ...lazyPage(() => import("@/features/auth/pages/ForgotPasswordPage").then((m) => m.ForgotPasswordPage)) },
]

export const router = createBrowserRouter([
  {
    element: <><RouteMotion /><Outlet /><ScrollRestoration /></>,
    children: routes,
  },
])
