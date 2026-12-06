/**
 * @page LoginPage
 * @feature auth
 * @purpose Figma "لوغ ان": phone + password login, links to forgot password and sign up.
 * @data useLoginForm (POST /auth/login via useAuth).
 * @rules Keeps ?redirect= on the sign-up link so the visitor returns to the same page (concept §3.8).
 *        When the server ended the session, a notice appears before the form fields.
 * @uses AuthShell, AuthField, PhoneInput, PasswordInput, SubmitButton, FormAlert
 * @used-by router (/login)
 * @spec Figma Auth/لوغ ان · docs/figma-auth-report.md · swagger POST /auth/login
 */
import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { AUTH_PATHS, sessionExpired } from "@/shared/auth"
import { AuthShell } from "../components/AuthShell"
import { AuthField, PasswordInput, PhoneInput } from "../components/fields"
import { FormAlert, SubmitButton } from "@/shared/ui/feedback"
import { Notice } from "@/shared/ui/Notice"
import { useLoginForm } from "../hooks/useLoginForm"
import { AUTH_LABELS } from "../labels"

const L = AUTH_LABELS.login
const F = AUTH_LABELS.fields

export function LoginPage() {
  const { form, onSubmit, isSubmitting, formError } = useLoginForm()
  const { search } = useLocation()
  const errors = form.formState.errors
  const [expired] = useState(sessionExpired)

  return (
    <AuthShell
      onSubmit={onSubmit}
      noValidate
      title={L.title}
      className="lg:pt-[18px]"
      action={
        <div className="flex flex-col gap-[26px]">
          <SubmitButton loading={isSubmitting}>{L.submit}</SubmitButton>
          <p className="text-center text-xl leading-[25px] font-bold text-brand-ink">
            {L.noAccount}{" "}
            <Link to={`${AUTH_PATHS.register}${search}`} className="text-brand-burgundy hover:underline">
              {L.createAccount}
            </Link>
          </p>
        </div>
      }
    >
      <div className="flex flex-col gap-[26px]">
        {expired && (
          <Notice tone="orange" className="text-sm" role="status">
            {L.expired}
          </Notice>
        )}
        <AuthField label={F.phone} error={errors.phone?.message}>
          {({ inputId, errorId }) => (
            <PhoneInput
              id={inputId}
              errorId={errorId}
              invalid={!!errors.phone}
              autoComplete="username"
              {...form.register("phone")}
            />
          )}
        </AuthField>
        <div className="flex flex-col gap-2">
          <AuthField label={F.password} error={errors.password?.message}>
            {({ inputId, errorId }) => (
              <PasswordInput
                id={inputId}
                errorId={errorId}
                invalid={!!errors.password}
                {...form.register("password")}
              />
            )}
          </AuthField>
          <Link
            to={AUTH_PATHS.forgotPassword}
            className="inline-flex min-h-6 items-center self-start text-base leading-5 font-bold text-brand-burgundy hover:underline"
          >
            {L.forgotPassword}
          </Link>
        </div>
        {formError && <FormAlert>{formError}</FormAlert>}
      </div>
    </AuthShell>
  )
}
