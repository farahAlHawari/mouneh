/**
 * @component ChatCards
 * @feature chatbot (shared)
 * @purpose State cards of the thread: cut reply (resend), notices, connection status, and the countdown ring.
 * @rules Part of ChatWidget (its header comment holds the design and behaviour rules); moved out unchanged.
 * @used-by shared/chatbot
 */
import { useState, type CSSProperties, type ReactNode } from "react"
import { Clock, Info, RefreshCw } from "lucide-react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useChatStore, type ChatStatus } from "./chat-store"
import { useCountdown } from "./chat-hooks"
import { CHAT_LABELS as L } from "./labels"

const cardButton =
  "m-press inline-flex items-center gap-1.5 rounded-lg bg-brand-burgundy px-3.5 py-2 text-sm leading-none font-bold text-brand-cream outline-none transition-opacity hover:bg-brand-burgundy/90 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:opacity-50"

function Card({ tone, children, action }: { tone: "error" | "sand"; children: ReactNode; action?: ReactNode }) {
  return (
    <li
      role="status"
      className={cn(
        "chat-card flex w-[90%] flex-col gap-3 self-end rounded-[14px] border px-4 py-3.5 text-sm leading-relaxed font-light text-(--b-text-soft)",
        tone === "error" ? "border-brand-burgundy/20 bg-brand-burgundy/[0.07]" : "border-transparent bg-brand-sand",
      )}
    >
      {children}
      {action && <span className="flex justify-end">{action}</span>}
    </li>
  )
}

/** A reply that broke off (or a question that hit a limit): resend, after the wait if there is one. */
export function CutCard({ questionId }: { questionId: string }) {
  const notice = useChatStore((s) => s.notice)
  const cooldownUntil = useChatStore((s) => s.cooldownUntil)
  const canRetry = useChatStore((s) => s.status === "online" && !s.pending)
  const retry = useChatStore((s) => s.retry)
  const seconds = useCountdown(cooldownUntil)
  const waiting = seconds > 0
  const text = notice && notice.code !== "INTERRUPTED" && notice.message ? notice.message : L.cutReply
  return (
    <Card
      tone={waiting ? "sand" : "error"}
      action={
        <button type="button" onClick={() => retry(questionId)} disabled={!canRetry || waiting} className={cardButton}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          {L.retry}
        </button>
      }
    >
      <span className="flex items-start gap-2.5">
        {waiting && <CountdownRing seconds={seconds} until={cooldownUntil} />}
        <span>
          {text}
          {waiting && <span className="mt-0.5 block font-bold text-brand-burgundy tabular-nums">{L.waitFor(seconds)}</span>}
        </span>
      </span>
    </Card>
  )
}

/** Notices that do not cost the question (refused text handed back, a reply already on its way). */
export function NoticeCard({ code, message }: { code: string; message: string }) {
  const dismiss = useChatStore((s) => s.dismissNotice)
  return (
    <Card
      key={code}
      tone="sand"
      action={
        <button type="button" onClick={dismiss} className="rounded-md px-2 py-1 text-sm font-bold text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange">
          {L.dismiss}
        </button>
      }
    >
      <span className="flex items-start gap-2">
        <Info className="mt-0.5 size-4 shrink-0 text-brand-burgundy" aria-hidden="true" />
        {message}
      </span>
    </Card>
  )
}

/** The connection: reconnecting by itself, over (reconnect by hand) or the chat switched off. */
export function StatusCard({ status }: { status: ChatStatus }) {
  const reconnect = useChatStore((s) => s.reconnect)
  const notice = useChatStore((s) => s.notice)
  if (status === "offline") {
    return (
      <li className="chat-bubble flex max-w-[90%] self-end" data-role="bot">
        <p role="status" className="flex items-center gap-2 rounded-2xl rounded-ee-[4px] bg-brand-sand px-4 py-3 text-sm leading-relaxed font-light text-(--b-text-soft)">
          {L.reconnecting}
          <span aria-hidden="true" className="chat-dots flex shrink-0 items-center gap-1">
            <span className="size-1.5 rounded-full bg-brand-burgundy" />
            <span className="size-1.5 rounded-full bg-brand-burgundy/70" />
            <span className="size-1.5 rounded-full bg-brand-burgundy/45" />
          </span>
        </p>
      </li>
    )
  }
  if (status === "stopped") {
    return (
      <Card
        tone="sand"
        action={
          <button type="button" onClick={reconnect} className={cardButton}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            {L.reconnect}
          </button>
        }
      >
        {L.stopped}
      </Card>
    )
  }
  if (status === "connecting") {
    return (
      <li className="chat-bubble flex self-end text-xs text-(--b-text-subtle)" data-role="bot" role="status">
        <RefreshCw className="chat-spin me-1.5 size-3.5" aria-hidden="true" />
        {L.placeholder.connecting}
      </li>
    )
  }
  if (status === "disabled") {
    return (
      <Card
        tone="sand"
        action={
          <Link to="/contact" className={cardButton}>
            {L.contact}
          </Link>
        }
      >
        {notice?.code === "CHATBOT_DISABLED" && notice.message ? notice.message : L.disabled}
      </Card>
    )
  }
  return null
}

function CountdownRing({ seconds, until }: { seconds: number; until: number }) {
  // The ring length is the whole wait as it was first seen, so it empties evenly.
  const [total, setTotal] = useState({ until: 0, seconds: 0 })
  if (seconds > 0 && total.until !== until) setTotal({ until, seconds })
  return (
    <span className="relative grid size-9 shrink-0 place-items-center" aria-hidden="true">
      <svg viewBox="0 0 36 36" className="absolute inset-0 size-9 -rotate-90">
        <circle cx="18" cy="18" r="16" fill="none" strokeWidth="2.5" className="stroke-brand-cream" />
        <circle
          key={until}
          cx="18"
          cy="18"
          r="16"
          pathLength={1}
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="chat-ring stroke-brand-burgundy"
          style={{ "--chat-wait": `${seconds}s`, strokeDashoffset: 1 - seconds / Math.max(total.seconds, seconds) } as CSSProperties}
        />
      </svg>
      <Clock className="size-4 text-brand-burgundy" />
    </span>
  )
}

/* Composer ---------------------------------------------------------------------------------------------------------- */
