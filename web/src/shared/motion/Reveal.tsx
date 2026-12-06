/**
 * @component Reveal
 * @purpose Shows its content gradually when it scrolls into view (fade + slide), once per page visit.
 *          Variants: up / start / end / zoom move the block; "items" keeps it in place and only brings in its items.
 * @rules - IntersectionObserver + CSS (reveal.css), no animation library.
 *        - `items`: a CSS selector of children that come in one after another (cards of a list…), each delayed by
 *          its index (outermost matches only). Children that mount after the reveal (data that loads later) just show, without delay.
 *        - prefers-reduced-motion: shown at once, no movement (also enforced in reveal.css).
 *        - Logical direction: "start" comes from the reading start side (right in RTL).
 *        - An empty Reveal (child returned null) is hidden so it adds no flex/grid gap.
 * @used-by features/home/HomePage, features/about/AboutPage
 */
import { useEffect, useRef, type ElementType, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { prefersReducedMotion } from "./useReducedMotion"
import "./reveal.css"

export type RevealVariant = "up" | "start" | "end" | "zoom" | "items"

type RevealProps = {
  children: ReactNode
  as?: ElementType
  variant?: RevealVariant
  /** Delay before this block starts, in ms. */
  delay?: number
  /** Selector of children revealed one after another. */
  items?: string
  /** Delay between two items, in ms. */
  step?: number
  className?: string
}

export function Reveal({ children, as: Tag = "div", variant = "up", delay = 0, items, step = 90, className }: RevealProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const show = () => {
      if (items) {
        // Only the outermost matches: a card's own list (badges…) moves with its card.
        const outermost = Array.from(el.querySelectorAll<HTMLElement>(items)).filter((item) => {
          const outer = item.parentElement?.closest(items)
          return !outer || !el.contains(outer)
        })
        outermost.forEach((item, index) => {
          item.dataset.revealItem = ""
          item.style.setProperty("--reveal-i", String(index))
        })
        // Let the items take their hidden state before the transition starts.
        void el.offsetWidth
      }
      el.classList.add("is-revealed")
    }
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      el.classList.add("is-revealed")
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        show()
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [items])

  return (
    <Tag
      ref={ref}
      data-reveal={variant}
      className={cn("empty:hidden", className)}
      style={{ "--reveal-delay": `${delay}ms`, "--reveal-step": `${step}ms` } as React.CSSProperties}
    >
      {children}
    </Tag>
  )
}
