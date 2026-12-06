/**
 * @component AuthField, TextInput, PasswordInput, PhoneInput, TermsCheckbox
 * @feature auth
 * @purpose The Figma auth form controls: label (Light 16) + 40px input (radius 12, 1px --b-stroke) + field error.
 * @data Uncontrolled inputs wired with react-hook-form `register` (ref passed as a prop, React 19).
 * @rules - Focus border brand-orange; invalid border burgundy (no focus/error design yet, ف5).
 *        - PasswordInput: eye toggle at the end side (left in RTL). PhoneInput: digits typed LTR, no visible dial code
 *          (lib/phone adds +963 and limits what can be typed).
 *        - The eye icon fades in when it switches (m-fade).
 *        - TermsCheckbox: must be checked to register (swagger accept_terms); 24px tap area around the 18px box. Its tap area is 24px around the 18px box.
 * @uses b-tokens.css, lucide
 * @used-by LoginPage, RegisterPage, ForgotPasswordPage
 * @spec Figma Auth (Frame 1984079899/900) · docs/figma-auth-report.md
 */
import "@/shared/styles/motion.css"
import { useId, useState, type ComponentProps, type ReactNode } from "react"
import { Check, Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { cleanPhoneEvent } from "@/shared/lib/phone-event"
import { AUTH_LABELS } from "../labels"

const inputBox =
  "h-10 w-full rounded-[12px] border border-(--b-stroke) transition-colors focus-within:border-brand-orange has-aria-invalid:border-brand-burgundy"
const inputText =
  "size-full rounded-[12px] bg-transparent px-3 text-base leading-none font-light text-(--b-text-subtle) outline-none"

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="text-sm leading-none font-light text-brand-burgundy">
      {children}
    </p>
  )
}

type FieldProps = {
  label: string
  error?: string
  children: (ids: { inputId: string; errorId: string }) => ReactNode
}

export function AuthField({ label, error, children }: FieldProps) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <label htmlFor={inputId} className="text-base leading-5 font-light text-brand-ink">
        {label}
      </label>
      {children({ inputId, errorId })}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  )
}

type InputProps = ComponentProps<"input"> & { invalid?: boolean; errorId?: string }

export function TextInput({ className, invalid, errorId, ...props }: InputProps) {
  return (
    <div className={inputBox}>
      <input
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className={cn(inputText, className)}
        {...props}
      />
    </div>
  )
}

export function PhoneInput({ className, onChange, ...props }: InputProps) {
  return (
    <TextInput
      type="tel"
      inputMode="tel"
      dir="ltr"
      autoComplete="tel"
      className={cn("text-end", className)}
      onChange={(event) => {
        cleanPhoneEvent(event)
        onChange?.(event)
      }}
      {...props}
    />
  )
}

export function PasswordInput({ className, invalid, errorId, ...props }: InputProps) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? Eye : EyeOff
  return (
    <div className={cn(inputBox, "relative")}>
      <input
        type={visible ? "text" : "password"}
        autoComplete="current-password"
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className={cn(inputText, "pe-11", className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? AUTH_LABELS.fields.hidePassword : AUTH_LABELS.fields.showPassword}
        className="absolute end-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-brand-burgundy outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
      >
        <Icon key={String(visible)} className="m-fade size-4" />
      </button>
    </div>
  )
}

type TermsCheckboxProps = ComponentProps<"input"> & { error?: string; children: ReactNode }

export function TermsCheckbox({ error, children, ...props }: TermsCheckboxProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2.5">
        {/* 24px tap area (WCAG 2.5.8) around the 18px box drawn by Figma. */}
        <span className="relative grid size-6 shrink-0 place-items-center">
          <input
            id={id}
            type="checkbox"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
            {...props}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none size-[18px] rounded-[2px] border-2 border-(--b-input-text) peer-checked:border-brand-burgundy peer-checked:bg-brand-burgundy peer-aria-invalid:border-brand-burgundy"
          />
          <Check
            aria-hidden="true"
            strokeWidth={3}
            className="pointer-events-none absolute size-3.5 text-(--b-on-primary) opacity-0 peer-checked:opacity-100"
          />
        </span>
        <label htmlFor={id} className="text-base leading-5 font-light text-brand-ink">
          {children}
        </label>
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  )
}
