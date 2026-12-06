/**
 * @page LoginPage
 * @feature auth
 * @purpose Admin sign-in page (route /admin/login).
 * @data Calls useAuth().login → AuthProvider → authApi (Swagger POST /auth/login).
 * @rules - Validates input locally (Zod, react-hook-form + zodResolver) before calling the API; a field's error clears
 *          when it is edited, and API field errors (422) go under their field.
 *        - Shows the Backend/API error as returned; never simulates success.
 *        - Already signed in → redirected to the requested page or /admin.
 *        - No customer registration in the dashboard.
 * @layout Same two panes as the website sign-in (web AuthShell): the form on paper, and a burgundy panel with
 *         the brand pattern and vertical logo from lg up. Below lg the logo sits above the form.
 * @uses BrandLogo, LoginForm, useAuth, loginSchema, react-hook-form, LoadingState
 * @used-by router.tsx
 * @spec IMPLEMENTATION_PLAN §7
 */
import patternUrl from "@/assets/brand/pattern.png"
import verticalLogoUrl from "@/assets/brand/logo-vertical.png"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { Navigate, useLocation, useNavigate, type Location } from "react-router-dom"

import { BrandLogo } from "@/app/components/BrandLogo"
import { ROUTES } from "@/app/router/paths"
import { LoginForm } from "@/components/login-form"
import { authLabels } from "@/features/auth/labels"
import { loginSchema, type LoginFormValues } from "@/features/auth/validation/login.schema"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { useAuth } from "@/shared/hooks/useAuth"
import { toApiError } from "@/shared/lib/api/api-error"

function redirectTarget(state: unknown): string {
  const from = (state as { from?: Location } | null)?.from
  if (from && from.pathname !== ROUTES.login) {
    return `${from.pathname}${from.search}${from.hash}`
  }
  return ROUTES.root
}

export function LoginPage() {
  const { status, login, sessionError } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const form = useForm<LoginFormValues, unknown, LoginFormValues>({
    defaultValues: { phone: "", password: "" },
    resolver: zodResolver(loginSchema),
  })
  const values = useWatch({ control: form.control }) as LoginFormValues
  const { errors } = form.formState
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (status === "authenticated" && !isSubmitting) {
    return <Navigate to={redirectTarget(location.state)} replace />
  }

  function handleChange(field: keyof LoginFormValues, value: string) {
    form.setValue(field, value)
    form.clearErrors(field)
  }

  const handleSubmit = form.handleSubmit(async (data) => {
    setFormError(null)
    setIsSubmitting(true)
    try {
      await login(data)
      navigate(redirectTarget(location.state), { replace: true })
    } catch (error) {
      const apiError = toApiError(error)
      for (const field of ["phone", "password"] as const) {
        const message = apiError.fieldErrors[field]
        if (message) form.setError(field, { message })
      }
      setFormError(
        apiError.kind === "unauthorized"
          ? authLabels.invalidCredentials
          : apiError.kind === "forbidden"
            ? authLabels.accountDisabled
            : apiError.message
      )
      setIsSubmitting(false)
    }
  })

  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div className="flex flex-col items-center gap-2 self-center lg:hidden">
            <BrandLogo size="lg" />
          </div>
          {status === "loading" ? (
            <LoadingState label={authLabels.checkingSession} />
          ) : (
            <LoginForm
              values={values}
              fieldErrors={{ phone: errors.phone?.message, password: errors.password?.message }}
              formError={formError ?? sessionError?.message ?? null}
              isSubmitting={isSubmitting}
              onChange={handleChange}
              onSubmit={() => void handleSubmit()}
            />
          )}
        </div>
      </div>
      {/* The website sign-in panel: burgundy with the brand pattern and the vertical logo (desktop only). */}
      <aside
        aria-hidden="true"
        className="hidden items-center justify-center bg-primary bg-repeat lg:flex"
        style={{ backgroundImage: `url(${patternUrl})` }}
      >
        <img src={verticalLogoUrl} alt="" width={181} height={236} />
      </aside>
    </main>
  )
}
