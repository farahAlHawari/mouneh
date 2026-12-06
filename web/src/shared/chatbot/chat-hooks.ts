/**
 * @module chat-hooks
 * @feature chatbot (shared)
 * @purpose Chat widget hooks: countdown, sticky scroll, reply announcement, unseen reply dot, teaser pill.
 * @rules Part of ChatWidget (its header comment holds the design and behaviour rules); moved out unchanged.
 * @used-by shared/chatbot
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { useSplashDone } from "@/shared/splash/splash-state"
import { useChatStore, type ChatMessage } from "./chat-store"
import { CHAT_LABELS as L } from "./labels"

const TEASER_KEY = "mouneh.chat.teaser"

/** Seconds left until `until` (epoch ms), ticking once a second; 0 when over. */
export function useCountdown(until: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (until <= Date.now()) return
    let timer = 0
    const tick = () => {
      const current = Date.now()
      setNow(current)
      if (current < until) timer = window.setTimeout(tick, (until - current) % 1000 || 1000)
    }
    timer = window.setTimeout(tick, 0)
    return () => window.clearTimeout(timer)
  }, [until])
  return Math.max(0, Math.ceil((until - now) / 1000))
}

/** Follows new text (and new state cards) only while the visitor reads the end of the conversation. */
export function useStickyScroll(...deps: unknown[]) {
  const list = useRef<HTMLDivElement>(null)
  const atBottom = useRef(true)
  const onScroll = () => {
    const node = list.current
    if (node) atBottom.current = node.scrollHeight - node.scrollTop - node.clientHeight < 48
  }
  useLayoutEffect(() => {
    const node = list.current
    if (node && atBottom.current) node.scrollTop = node.scrollHeight
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return { list, onScroll, stickToBottom: () => (atBottom.current = true) }
}

/** The text of a reply that finished while the panel is open, for the screen reader (history is not read again). */
export function useReplyAnnouncement(messages: ChatMessage[]) {
  const lastDone = messages.findLast((m) => m.role === "bot" && m.state === "done")
  const [seen] = useState(lastDone?.id)
  return lastDone && lastDone.id !== seen ? L.replied(lastDone.text) : ""
}

/** A reply that arrived while the panel was closed puts a dot on the button. */
export function useUnseenReply(open: boolean) {
  const count = useChatStore((s) => s.messages.filter((m) => m.role === "bot" && m.state === "done").length)
  const [seen, setSeen] = useState(count)
  if (open && seen !== count) setSeen(count)
  return !open && count > seen
}

/** «كيف بقدر ساعدك؟» stays above the closed button (Figma), shortly after the page arrives (after the opening splash,
 *  when it plays). Its X hides it for this tab (sessionStorage); opening the chat hides it while the panel is open. */
export function useTeaser(open: boolean) {
  const splashDone = useSplashDone()
  const [ready, setReady] = useState(false)
  const [dismissed, setDismissed] = useState(teaserDismissed)
  useEffect(() => {
    if (!splashDone) return
    const show = window.setTimeout(() => setReady(true), 1200)
    return () => window.clearTimeout(show)
  }, [splashDone])
  const dismiss = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem(TEASER_KEY, "1")
    } catch {
      // ignore
    }
  }
  return { visible: ready && !dismissed && !open, dismiss }
}

function teaserDismissed() {
  try {
    return sessionStorage.getItem(TEASER_KEY) === "1"
  } catch {
    return false
  }
}
