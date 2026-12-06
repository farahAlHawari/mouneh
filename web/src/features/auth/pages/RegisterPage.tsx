/**
 * @page RegisterPage
 * @feature auth
 * @purpose Figma "إنشاء حساب": names, phone, password, terms checkbox → OTP screen (same route).
 * @data useRegisterFlow (POST /auth/register → POST /auth/register/verify-otp → session).
 * @rules No confirm-password field in Figma (confirm_password is sent equal, ف14). No address at sign-up (concept §3.8).
 *        Keeps ?redirect= on the login link.
 * @uses AuthShell, AuthField, TextInput, PhoneInput, PasswordInput, TermsCheckbox, RegisterOtpStep
 * @used-by router (/register)
 * @spec Figma Auth/إنشاء حساب, Auth/OTP · docs/figma-auth-report.md · swagger RegisterRequest
 */
import { Link, useLocation } from "react-router-dom"
import { AUTH_PATHS } from "@/shared/auth"
import { AuthShell } from "../components/AuthShell"
import { AuthField, PasswordInput, PhoneInput, TermsCheckbox, TextInput } from "../components/fields"
import { FormAlert, SubmitButton } from "@/shared/ui/feedback"
import { RegisterOtpStep } from "../components/RegisterOtpStep"
import { useRegisterFlow } from "../hooks/useRegisterFlow"
import { AUTH_LABELS, TERMS_PATH } from "../labels"

const L = AUTH_LABELS.register
const F = AUTH_LABELS.fields

export function RegisterPage() {
  const { form, onSubmit, isSubmitting, formError, otp } = useRegisterFlow()
  const { search } = useLocation()
  const errors = form.formState.errors

  if (otp.open) {
    return (
      <RegisterOtpStep
        onVerify={otp.verify}
        onResend={otp.resend}
        verifying={otp.verifying}
        resending={otp.resending}
        otp={otp}
      />
    )
  }

  return (
    <AuthShell
      onSubmit={onSubmit}
      noValidate
      title={L.title}
      action={
        <div className="flex flex-col gap-[26px]">
          <SubmitButton loading={isSubmitting}>{L.submit}</SubmitButton>
          <p className="text-center text-xl leading-[25px] font-bold text-brand-ink">
            {L.haveAccount}{" "}
            <Link to={`${AUTH_PATHS.login}${search}`} className="text-brand-burgundy hover:underline">
              {L.login}
            </Link>
          </p>
        </div>
      }
    >
      <div className="flex flex-col gap-[26px]">
        <div className="flex gap-4">
          <AuthField label={F.firstName} error={errors.first_name?.message}>
            {({ inputId, errorId }) => (
              <TextInput
                id={inputId}
                errorId={errorId}
                invalid={!!errors.first_name}
                autoComplete="given-name"
                {...form.register("first_name")}
              />
            )}
          </AuthField>
          <AuthField label={F.lastName} error={errors.last_name?.message}>
            {({ inputId, errorId }) => (
              <TextInput
                id={inputId}
                errorId={errorId}
                invalid={!!errors.last_name}
                autoComplete="family-name"
                {...form.register("last_name")}
              />
            )}
          </AuthField>
        </div>
        <AuthField label={F.phone} error={errors.phone?.message}>
          {({ inputId, errorId }) => (
            <PhoneInput id={inputId} errorId={errorId} invalid={!!errors.phone} {...form.register("phone")} />
          )}
        </AuthField>
        <AuthField label={F.password} error={errors.password?.message}>
          {({ inputId, errorId }) => (
            <PasswordInput
              id={inputId}
              errorId={errorId}
              invalid={!!errors.password}
              autoComplete="new-password"
              {...form.register("password")}
            />
          )}
        </AuthField>
        <TermsCheckbox error={errors.accept_terms?.message} {...form.register("accept_terms")}>
          {L.termsPrefix}
          <Link to={TERMS_PATH} target="_blank" className="inline-flex min-h-6 items-center underline hover:text-brand-burgundy">
            {L.termsLink}
          </Link>
        </TermsCheckbox>
        {formError && <FormAlert>{formError}</FormAlert>}
      </div>
    </AuthShell>
  )
}
