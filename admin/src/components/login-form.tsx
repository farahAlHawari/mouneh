/**
 * @component LoginForm
 * @feature auth
 * @purpose Admin login form adapted from the shadcn login-01 block (presentational).
 * @props values, fieldErrors, formError, isSubmitting, onChange, onSubmit.
 * @rules No API calls here; LoginPage owns state, validation and the login action.
 *        Out of scope and removed from the block: Google login, sign-up, forgot password.
 *        The card rises in on open (m-enter). Phone has no placeholder and no hint (Farah, 2026-12-05): the rule
 *        (10 digits, or + country code and number) is checked on submit and only the error explains it.
 *        «تسجيل الدخول» is the page h1 (coach review 2026-12-05), styled as the card title.
 * @uses Card, Field, Input, Button, Spinner
 * @used-by LoginPage
 */
import { EyeIcon, EyeOffIcon } from "lucide-react"
import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { authLabels } from "@/features/auth/labels"
import type { LoginFieldErrors, LoginFormValues } from "@/features/auth/validation/login.schema"
import { cn } from "@/lib/utils"

type LoginFormProps = {
  values: LoginFormValues
  fieldErrors: LoginFieldErrors
  formError?: string | null
  isSubmitting: boolean
  onChange: (field: keyof LoginFormValues, value: string) => void
  onSubmit: () => void
  className?: string
}

export function LoginForm({
  values,
  fieldErrors,
  formError,
  isSubmitting,
  onChange,
  onSubmit,
  className,
}: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <div className={cn("m-enter flex flex-col gap-6", className)}>
      <Card>
        <CardHeader>
          <h1 data-slot="card-title" className="font-heading text-2xl leading-normal font-bold text-primary">{authLabels.title}</h1>
          <CardDescription>{authLabels.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate>
            <FieldGroup>
              <Field data-invalid={fieldErrors.phone ? true : undefined}>
                <FieldLabel htmlFor="phone">{authLabels.phone}</FieldLabel>
                <Input
                  id="phone"
                  type="tel"
                  dir="ltr"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  value={values.phone}
                  disabled={isSubmitting}
                  aria-invalid={fieldErrors.phone ? true : undefined}
                  onChange={(event) => onChange("phone", event.target.value)}
                />
                {fieldErrors.phone && <FieldError>{fieldErrors.phone}</FieldError>}
              </Field>
              <Field data-invalid={fieldErrors.password ? true : undefined}>
                <FieldLabel htmlFor="password">{authLabels.password}</FieldLabel>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    dir="ltr"
                    autoComplete="current-password"
                    className="ps-10"
                    value={values.password}
                    disabled={isSubmitting}
                    aria-invalid={fieldErrors.password ? true : undefined}
                    onChange={(event) => onChange("password", event.target.value)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="absolute end-1 top-1/2 -translate-y-1/2 text-muted-foreground"
                    aria-label={showPassword ? authLabels.hidePassword : authLabels.showPassword}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((shown) => !shown)}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </Button>
                </div>
                {fieldErrors.password && <FieldError>{fieldErrors.password}</FieldError>}
              </Field>
              {formError && (
                <p role="alert" className="rounded-[12px] bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {formError}
                </p>
              )}
              <Field>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Spinner />}
                  {isSubmitting ? authLabels.submitting : authLabels.submit}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
