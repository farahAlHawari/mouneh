/**
 * @component ChatWidget
 * @feature chatbot (shared)
 * @purpose «مساعد مونة»: the floating chat button (bottom end = bottom left in RTL) and its panel, as Figma «حالات عرض الشات بوت».
 * @rules - Button colors (Figma): white with a burgundy icon on the home page, burgundy with a cream icon elsewhere.
 *        - Pages (Figma «وين في تشات»): home, products, product details, grandmas, boxes, subscriptions (not their checkout
 *          / payment), shipping and occasions, cart, profile (/account). Elsewhere the button is not there and an open
 *          panel closes. The socket opens on the first open only (chat-store). The pill «كيف بقدر ساعدك؟» stays above
 *          the closed button (Figma), 1.2s after the opening splash is gone; its X hides it for this tab.
 *        - Panel 380×560 (white, radius 20) above the 62px button on tablets and up, a full screen sheet on phones.
 *          Header burgundy with Mouna's face, «مساعد مونة» and «يساعدك تستخدم الموقع»; a status dot on the face.
 *        - Thread: questions in burgundy on the start side, replies in sand on the end side (radius 16, 4 at the tail).
 *          Under the welcome: two suggested questions + the privacy note; after each reply, two questions not asked yet.
 *        - States drawn in Figma: typing dots («عم يجهز الرد...»), streaming caret («عم يكتب الرد...»), a reply cut off
 *          (faded part + pink card «إعادة إرسال سؤالك»), session over (card «إعادة الاتصال», «غير متصل»), reconnecting
 *          (dots bubble, «بانتظار الاتصال...»). Same pattern for the rest: wait / rate limits (card with a countdown ring,
 *          the resend waits for it), unavailable (card with «تواصل معنا»), refused question (card, text back in the
 *          field), questions left today, too long (counter + the field shakes).
 *        - Enter sends, Shift+Enter adds a line. Auto-scroll only while the visitor is at the bottom.
 *        - Accessibility: the list is role="log"; finished replies are announced once in a polite live region; Esc closes
 *          and focus goes back to the button. Not modal: the page stays usable behind it on desktop.
 *        - Motion: chatbot.css (button arrival and icon swap, panel grows from the button, bubbles rise from their side,
 *          cards unroll, chips slide in, dots, caret, countdown ring, the plane flies off on send, shake on a refused send).
 * @data useChatStore (shared/chatbot/chat-store)
 * @parts ChatPanel, ChatHeader, ChatThread, ChatCards, ChatComposer, chat-hooks (split for size, coach review 2026-12-05)
 * @used-by features/header-actions/HeaderActions (lazy)
 * @spec Figma «حالات عرض الشات بوت» · backend chatbot-frontend-handoff.md
 */
import "@/shared/styles/motion.css"
import "@/shared/styles/b-tokens.css"
import "./chatbot.css"
import { useEffect, useRef, useState } from "react"
import { MessageCircleText, X } from "lucide-react"
import { useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useChatStore } from "./chat-store"
import { ChatPanel } from "./ChatPanel"
import { useTeaser, useUnseenReply } from "./chat-hooks"
import { CHAT_LABELS as L } from "./labels"

/** Figma «وين في تشات». */
const CHAT_PAGES = [/^\/$/, /^\/products(\/|$)/, /^\/grandmas(\/|$)/, /^\/subscriptions(\/[^/]+)?\/?$/, /^\/shipping(\/|$)/, /^\/events(\/|$)/, /^\/cart\/?$/, /^\/account(\/|$)/]

export default function ChatWidget() {
  const { pathname } = useLocation()
  const here = CHAT_PAGES.some((page) => page.test(pathname))
  const open = useChatStore((s) => s.open)
  const setOpen = useChatStore((s) => s.setOpen)

  useEffect(() => {
    if (!here && useChatStore.getState().open) setOpen(false)
  }, [here, setOpen])

  return here ? <Launcher open={open} setOpen={setOpen} onHome={pathname === "/"} /> : null
}

/** onHome (Figma «الصفحة الرئيسية»): white button with a burgundy icon over the burgundy hero; burgundy elsewhere. */
function Launcher({ open, setOpen, onHome }: { open: boolean; setOpen: (open: boolean) => void; onHome: boolean }) {
  const launcher = useRef<HTMLButtonElement>(null)
  const unseen = useUnseenReply(open)
  const teaser = useTeaser(open)

  // The panel stays mounted while it plays its exit.
  const [shown, setShown] = useState(open)
  const [leaving, setLeaving] = useState(false)
  if (open && (!shown || leaving)) {
    setShown(true)
    setLeaving(false)
  }
  if (!open && shown && !leaving) setLeaving(true)
  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(() => {
      setShown(false)
      setLeaving(false)
    }, 190)
    return () => window.clearTimeout(timer)
  }, [leaving])

  const close = () => {
    setOpen(false)
    launcher.current?.focus({ preventScroll: true })
  }

  return (
    <div dir="rtl" className="contents">
      {shown && <ChatPanel leaving={leaving} onClose={close} />}

      {teaser.visible && (
        <div className="chat-teaser fixed end-5 bottom-[96px] z-40 flex items-center gap-2.5 rounded-full bg-white py-2 ps-4 pe-2 shadow-[0_8px_24px_-6px_rgb(43_26_20/0.28)] max-sm:end-4 max-sm:bottom-[84px]">
          <button type="button" onClick={() => setOpen(true)} className="text-base font-bold text-brand-ink outline-none focus-visible:underline">
            {L.teaser}
          </button>
          <button
            type="button"
            onClick={teaser.dismiss}
            aria-label={L.dismissTeaser}
            className="m-press grid size-6 shrink-0 place-items-center rounded-full bg-brand-sand text-brand-ink outline-none hover:bg-brand-sand/70 focus-visible:ring-2 focus-visible:ring-brand-orange"
          >
            <X className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      )}

      <button
        ref={launcher}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={open ? L.close : L.open}
        aria-expanded={open}
        aria-controls="mouneh-chat"
        className={cn(
          "chat-launcher m-press fixed end-5 bottom-5 z-40 grid size-[62px] place-items-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-brand-orange/60 max-sm:end-4 max-sm:bottom-4 max-sm:size-[54px]",
          onHome
            ? "bg-white text-brand-burgundy shadow-[0_10px_26px_rgb(43_26_20/0.3)]"
            : "bg-brand-burgundy text-brand-cream shadow-[0_10px_26px_rgb(122_31_43/0.4)]",
          open && "max-sm:hidden",
        )}
      >
        {teaser.visible && <span aria-hidden="true" className={cn("chat-breathe absolute inset-0 rounded-full", onHome ? "bg-white" : "bg-brand-burgundy")} />}
        <span key={open ? "x" : "chat"} className="chat-launcher-icon relative grid place-items-center">
          {open ? <X className="size-6" strokeWidth={2.25} aria-hidden="true" /> : <MessageCircleText className="size-7" strokeWidth={1.9} aria-hidden="true" />}
        </span>
        {unseen && !open && (
          <span aria-hidden="true" className="m-pop-in absolute -top-0.5 -end-0.5 size-4 rounded-full border-2 border-brand-cream bg-brand-orange" />
        )}
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------------------------ */
