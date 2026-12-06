/**
 * @component PageHero
 * @feature shared
 * @purpose Website-style head band for detail pages (order, customer, …): sand gradient, small
 *          eyebrow line, burgundy title, a row of badges, and an optional block at the end
 *          (e.g. the order total). Same look as the home WelcomeBanner.
 * @props eyebrow?, title, media? (avatar / icon before the title), badges?, aside?, children? (extra rows).
 * @rules Presentational only; values come already formatted from the page.
 * @used-by OrderDetailsPage, CustomerProfilePage, ProductDetailsPage
 * @a11y The title is h2: the only h1 on a dashboard page is the SiteHeader title (2026-12-06).
 */
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export function PageHero({
  eyebrow,
  title,
  media,
  badges,
  aside,
  children,
  className,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  media?: ReactNode
  badges?: ReactNode
  aside?: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "rounded-[22px] border border-[var(--brand-stroke)] bg-[linear-gradient(110deg,var(--brand-cream),var(--brand-ivory)_65%)] p-5 sm:p-6",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        {media}
        <div className="flex min-w-0 flex-1 basis-60 flex-col gap-2">
          {eyebrow && <p className="text-sm font-light text-muted-foreground">{eyebrow}</p>}
          <h2 className="text-2xl leading-tight font-bold break-words text-primary sm:text-[28px]">{title}</h2>
          {badges && <div className="flex flex-wrap items-center gap-2 text-sm">{badges}</div>}
        </div>
        {aside && <div className="flex flex-col items-start gap-1 sm:items-end">{aside}</div>}
      </div>
      {children && <div className="mt-4 border-t border-[var(--brand-stroke)] pt-4">{children}</div>}
    </section>
  )
}
