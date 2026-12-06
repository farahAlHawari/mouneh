/**
 * @component ChatThread
 * @feature chatbot (shared)
 * @purpose Thread parts: bot bubble, message row (question / reply, grouped tails) and suggested-question chips.
 * @rules Part of ChatWidget (its header comment holds the design and behaviour rules); moved out unchanged.
 * @used-by shared/chatbot
 */
import { type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { ChatMessageText } from "./ChatMessageText"
import { type ChatMessage } from "./chat-store"
import { CHAT_LABELS as L } from "./labels"

const botBubble = "rounded-2xl rounded-ee-[4px] bg-brand-sand px-4 py-3 text-base leading-relaxed font-light"

export function BotBubble({ children }: { children: ReactNode }) {
  return (
    <li className="chat-bubble flex max-w-[85%] self-end" data-role="bot">
      <p className={botBubble}>{children}</p>
    </li>
  )
}

export function MessageRow({ message, grouped, children }: { message: ChatMessage; grouped: boolean; children?: ReactNode }) {
  const user = message.role === "user"
  if (message.state === "streaming" && !message.text) return null // the typing dots stand in until the first token
  return (
    <>
      <li className={cn("chat-bubble flex", user ? "self-start" : "self-end", grouped && "-mt-1.5", "max-w-[85%]")} data-role={user ? "user" : "bot"}>
        <p
          dir="rtl"
          className={cn(
            "break-words whitespace-pre-wrap [unicode-bidi:plaintext]",
            user
              ? "rounded-2xl rounded-es-[4px] bg-brand-burgundy px-4 py-2.5 text-[15px] leading-relaxed text-brand-cream"
              : message.state === "cut"
                ? "line-clamp-2 rounded-2xl rounded-ee-[4px] bg-brand-cream px-4 py-3 text-base leading-relaxed font-light text-(--b-text-subtle) transition-opacity"
                : botBubble,
            message.state === "streaming" && "chat-caret",
          )}
        >
          <span className="sr-only">{user ? L.you : L.bot}: </span>
          <ChatMessageText text={message.state === "cut" ? `${message.text.trim()}…` : message.text} />
        </p>
      </li>
      {children}
    </>
  )
}

export function Chips({ items, disabled, onPick }: { items: readonly string[]; disabled: boolean; onPick: (text: string) => void }) {
  return (
    <li className="self-start">
      <span className="sr-only">{L.suggestionsLabel}</span>
      <ul className="chat-chips flex flex-col items-start gap-2">
        {items.map((text) => (
          <li key={text}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(text)}
              className="m-press rounded-full border border-brand-burgundy bg-white px-3.5 py-1.5 text-base leading-snug font-light text-brand-burgundy outline-none transition-[background-color,color,transform] duration-200 hover:-translate-y-0.5 hover:bg-brand-burgundy hover:text-brand-cream focus-visible:ring-2 focus-visible:ring-brand-orange disabled:pointer-events-none disabled:opacity-50"
            >
              {text}
            </button>
          </li>
        ))}
      </ul>
    </li>
  )
}

/* State cards ------------------------------------------------------------------------------------------------------- */
