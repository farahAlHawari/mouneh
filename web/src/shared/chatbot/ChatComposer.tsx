/**
 * @component ChatComposer
 * @feature chatbot (shared)
 * @purpose The message field: Enter sends, Shift+Enter new line, counter, too-long shake, waits on limits.
 * @rules Part of ChatWidget (its header comment holds the design and behaviour rules); moved out unchanged.
 * @used-by shared/chatbot
 */
import { useEffect, useRef, useState, type RefObject } from "react"
import { Send } from "lucide-react"
import { cn } from "@/lib/utils"
import { MAX_MESSAGE_LENGTH, useChatStore } from "./chat-store"
import { useCountdown } from "./chat-hooks"
import { CHAT_LABELS as L } from "./labels"

export function Composer({ inputRef, onSend }: { inputRef: RefObject<HTMLTextAreaElement | null>; onSend: (text: string) => void }) {
  const status = useChatStore((s) => s.status)
  const pending = useChatStore((s) => s.pending)
  const streaming = useChatStore((s) => s.messages.at(-1)?.state === "streaming" && Boolean(s.messages.at(-1)?.text))
  const cooldownUntil = useChatStore((s) => s.cooldownUntil)
  const remaining = useChatStore((s) => s.remaining)
  const draft = useChatStore((s) => s.draft)
  const seconds = useCountdown(cooldownUntil)
  const [text, setText] = useState("")
  const [sent, setSent] = useState(0)
  const [shake, setShake] = useState(0)

  // INVALID_MESSAGE hands the question back to edit.
  const [draftKey, setDraftKey] = useState(draft?.key)
  if (draft && draft.key !== draftKey) {
    setDraftKey(draft.key)
    setText(draft.text)
  }

  const online = status === "online"
  const inputOff = !online || pending
  const waiting = seconds > 0
  const tooLong = text.length > MAX_MESSAGE_LENGTH
  const canSend = !inputOff && !waiting && text.trim().length > 0 && !tooLong
  const placeholder = pending
    ? streaming
      ? L.placeholder.writing
      : L.placeholder.preparing
    : status === "online"
      ? waiting
        ? L.placeholder.cooldown
        : L.placeholder.ready
      : status === "offline"
        ? L.placeholder.waiting
        : status === "disabled"
          ? L.placeholder.disabled
          : status === "stopped"
            ? L.placeholder.stopped
            : L.placeholder.connecting

  const wasOff = useRef(inputOff)
  useEffect(() => {
    // Give the field its focus back once a reply has finished (it was disabled meanwhile).
    if (wasOff.current && !inputOff && window.matchMedia("(min-width: 640px)").matches) inputRef.current?.focus({ preventScroll: true })
    wasOff.current = inputOff
  }, [inputOff, inputRef])

  const submit = () => {
    if (tooLong) setShake((n) => n + 1)
    if (!canSend) return
    onSend(text)
    setText("")
    setSent((n) => n + 1)
  }

  const lowOnQuestions = remaining && remaining.day <= 5

  return (
    <div className="border-t border-brand-sand bg-brand-cream px-3.5 pt-3 pb-3.5 max-sm:pb-[max(0.875rem,env(safe-area-inset-bottom))]">
      {lowOnQuestions && (
        <p key={remaining.day} className="m-fade mb-2 text-center text-xs font-light text-(--b-text-soft)" aria-live="polite">
          {L.remainingToday(remaining.day)}
        </p>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        className="flex items-end gap-2.5"
      >
        <label htmlFor="mouneh-chat-input" className="sr-only">
          {L.inputLabel}
        </label>
        <div
          key={shake}
          className={cn(
            "flex min-h-[52px] min-w-0 flex-1 items-center rounded-[14px] border border-brand-sand bg-white px-3.5 transition-colors focus-within:border-brand-burgundy/50",
            inputOff && "bg-white/60",
            tooLong && "border-brand-burgundy",
            shake > 0 && "chat-shake",
          )}
        >
          <textarea
            id="mouneh-chat-input"
            ref={inputRef}
            dir="auto"
            rows={1}
            value={text}
            disabled={inputOff}
            maxLength={MAX_MESSAGE_LENGTH + 200}
            aria-invalid={tooLong || undefined}
            aria-describedby={tooLong ? "mouneh-chat-count" : undefined}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                submit()
              }
            }}
            placeholder={placeholder}
            className="max-h-32 w-full resize-none bg-transparent py-3 text-[15px] leading-6 font-light text-brand-ink outline-none [field-sizing:content] placeholder:text-(--b-text-subtle) disabled:cursor-not-allowed"
          />
        </div>
        <button
          type="submit"
          disabled={!canSend}
          aria-label={waiting ? L.waitFor(seconds) : L.send}
          className="m-press grid size-12 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-brand-burgundy text-brand-cream outline-none transition-colors enabled:hover:bg-brand-burgundy/90 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:bg-brand-burgundy/35"
        >
          <span key={sent} className={cn("grid place-items-center", sent > 0 && "chat-fly")}>
            <Send className="size-5 -scale-x-100" strokeWidth={2} aria-hidden="true" />
          </span>
        </button>
      </form>
      {text.length > MAX_MESSAGE_LENGTH * 0.8 && (
        <p id="mouneh-chat-count" className={cn("mt-1.5 px-1 text-xs tabular-nums", tooLong ? "font-bold text-brand-burgundy" : "text-(--b-text-soft)")} aria-live="polite">
          {tooLong ? L.tooLong(MAX_MESSAGE_LENGTH) : `${text.length}/${MAX_MESSAGE_LENGTH}`}
        </p>
      )}
    </div>
  )
}

/* Hooks ------------------------------------------------------------------------------------------------------------ */
