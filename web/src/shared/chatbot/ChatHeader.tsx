/**
 * @component ChatHeader
 * @feature chatbot (shared)
 * @purpose Burgundy panel header: Mouna's face with the status dot, title, subtitle, reset and close.
 * @rules Part of ChatWidget (its header comment holds the design and behaviour rules); moved out unchanged.
 * @used-by shared/chatbot
 */
import { RotateCcw, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { type ChatStatus } from "./chat-store"
import { CHAT_LABELS as L } from "./labels"

export const AVATAR = "/images/grandma-icon.png"

const STATUS_DOT: Record<ChatStatus, string> = {
  idle: "bg-brand-sand",
  connecting: "bg-brand-orange animate-pulse motion-reduce:animate-none",
  online: "bg-brand-olive",
  offline: "bg-brand-orange animate-pulse motion-reduce:animate-none",
  stopped: "bg-brand-sand",
  disabled: "bg-brand-sand",
}

export function ChatHeader({ status, canReset, onReset, onClose }: { status: ChatStatus; canReset: boolean; onReset: () => void; onClose: () => void }) {
  const iconButton =
    "m-press grid size-[30px] place-items-center rounded-full bg-brand-cream/15 text-brand-cream outline-none transition-colors hover:bg-brand-cream/25 focus-visible:ring-2 focus-visible:ring-brand-orange"
  return (
    <header className="flex items-center gap-3 bg-brand-burgundy px-[18px] py-3.5 text-brand-cream max-sm:pt-[max(0.875rem,env(safe-area-inset-top))]">
      <span className="relative shrink-0">
        <img src={AVATAR} alt="" width={44} height={44} className="size-11 rounded-full bg-brand-cream object-cover p-0.5" />
        <span aria-hidden="true" className={cn("absolute -bottom-0.5 -end-0.5 size-3.5 rounded-full border-2 border-brand-burgundy transition-colors", STATUS_DOT[status])} />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="mouneh-chat-title" className="text-lg leading-tight font-bold">
          {L.title}
        </h2>
        <p className="mt-1 truncate text-[13px] leading-tight font-light text-brand-cream/80">
          {L.subtitle}
          <span className="sr-only" aria-live="polite">
            {" "}
            · {L.status[status]}
          </span>
        </p>
      </div>
      {canReset && (
        <button type="button" onClick={onReset} aria-label={L.clear} title={L.clear} className={cn(iconButton, "m-fade")}>
          <RotateCcw className="size-4" aria-hidden="true" />
        </button>
      )}
      <button type="button" onClick={onClose} aria-label={L.close} className={iconButton}>
        <X className="size-4" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </header>
  )
}
