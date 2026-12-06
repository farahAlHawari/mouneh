/**
 * @component ChatPanel
 * @feature chatbot (shared)
 * @purpose The open panel: header, thread (role="log"), cards and composer; parent of the chat parts.
 * @rules Part of ChatWidget (its header comment holds the design and behaviour rules); moved out unchanged.
 * @used-by shared/chatbot
 */
import { useEffect, useRef, type KeyboardEvent } from "react"
import { Info } from "lucide-react"
import { useChatStore, type ChatMessage } from "./chat-store"
import { CutCard, NoticeCard, StatusCard } from "./ChatCards"
import { Composer } from "./ChatComposer"
import { ChatHeader } from "./ChatHeader"
import { BotBubble, Chips, MessageRow } from "./ChatThread"
import { useReplyAnnouncement, useStickyScroll } from "./chat-hooks"
import { CHAT_LABELS as L } from "./labels"

export function ChatPanel({ leaving, onClose }: { leaving: boolean; onClose: () => void }) {
  const status = useChatStore((s) => s.status)
  const messages = useChatStore((s) => s.messages)
  const pending = useChatStore((s) => s.pending)
  const notice = useChatStore((s) => s.notice)
  const reset = useChatStore((s) => s.reset)
  const send = useChatStore((s) => s.send)
  const input = useRef<HTMLTextAreaElement>(null)
  const { list, onScroll, stickToBottom } = useStickyScroll(messages, pending, status, notice)
  const announcement = useReplyAnnouncement(messages)

  const asked = messages.some((m) => m.role === "user")
  const last = messages.at(-1)
  const streamingStarted = last?.role === "bot" && last.state === "streaming" && Boolean(last.text)
  const failedIndex = messages.findLastIndex((m) => m.state === "failed")
  // The cut card goes after the faded part of the reply, or under the question when nothing arrived.
  const cardAfter = failedIndex < 0 ? -1 : messages[failedIndex + 1]?.state === "cut" ? failedIndex + 1 : failedIndex
  const online = status === "online"
  const followUps = asked && online && !pending && last?.role === "bot" && last.state === "done" ? unasked(messages).slice(0, 2) : []
  const showNotice = notice && failedIndex < 0 && online && !["INTERRUPTED", "TOO_MANY_CONNECTIONS", "CHATBOT_DISABLED"].includes(notice.code)

  useEffect(() => {
    // A keyboard on a phone would cover half the welcome: focus the field on larger screens only.
    if (window.matchMedia("(min-width: 640px)").matches) input.current?.focus({ preventScroll: true })
  }, [])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation()
      onClose()
    }
  }

  const ask = (text: string) => {
    stickToBottom()
    send(text)
  }

  return (
    <section
      id="mouneh-chat"
      role="dialog"
      aria-modal="false"
      aria-labelledby="mouneh-chat-title"
      data-leaving={leaving || undefined}
      onKeyDown={onKeyDown}
      className="chat-panel fixed end-5 bottom-[96px] z-45 flex h-[min(560px,calc(100dvh-120px))] w-[380px] flex-col overflow-hidden rounded-[20px] bg-white text-brand-ink shadow-[0_20px_60px_rgb(43_26_20/0.28)] max-sm:inset-0 max-sm:h-dvh max-sm:w-full max-sm:rounded-none"
    >
      <ChatHeader status={status} canReset={asked && !pending} onReset={reset} onClose={onClose} />

      <div ref={list} onScroll={onScroll} role="log" aria-label={L.title} className="flex-1 overflow-y-auto overscroll-contain px-[18px] pt-[18px] pb-3">
        <ul className="flex flex-col gap-3">
          <BotBubble>{L.welcome}</BotBubble>
          {!asked && (
            <>
              <Chips items={L.suggestions.slice(0, 2)} disabled={!online || pending} onPick={ask} />
              <li className="chat-card flex items-start gap-2 rounded-[10px] bg-brand-cream px-3 py-[9px] text-[13px] leading-snug font-light text-(--b-text-soft)">
                <Info className="mt-px size-4 shrink-0" aria-hidden="true" />
                {L.privacy}
              </li>
            </>
          )}
          {messages.map((message, index) => (
            <MessageRow key={message.id} message={message} grouped={messages[index - 1]?.role === message.role}>
              {index === cardAfter && <CutCard questionId={messages[failedIndex].id} />}
            </MessageRow>
          ))}
          {pending && !streamingStarted && (
            <li className="chat-bubble flex self-end" data-role="bot">
              <span role="status" aria-label={L.typing} className="chat-dots flex items-center gap-1 rounded-2xl rounded-ee-[4px] bg-brand-sand px-4 py-3.5">
                <span className="size-2 rounded-full bg-brand-burgundy" />
                <span className="size-2 rounded-full bg-brand-burgundy/70" />
                <span className="size-2 rounded-full bg-brand-burgundy/45" />
              </span>
            </li>
          )}
          {followUps.length > 0 && <Chips key={last?.id} items={followUps} disabled={false} onPick={ask} />}
          {showNotice && <NoticeCard code={notice.code} message={notice.message} />}
          <StatusCard status={status} />
        </ul>
      </div>

      <Composer inputRef={input} onSend={ask} />
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  )
}

/** Suggested questions the visitor has not asked yet, in the order of the list. */
function unasked(messages: ChatMessage[]) {
  const asked = new Set(messages.filter((m) => m.role === "user").map((m) => m.text.trim()))
  return L.suggestions.filter((text) => !asked.has(text))
}

/* ------------------------------------------------------------------------------------------------------------------ */
