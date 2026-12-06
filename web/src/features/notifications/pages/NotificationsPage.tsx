/**
 * @page NotificationsPage
 * @feature notifications
 * @purpose In-app notifications, a page of its own opened from the header bell: all / unread, grouped by day, read state and link to the order.
 * @rules - Layout as Figma «الإشعارات» (Desktop UI): header (88px sand bell circle, title Bold 32, subtitle Light 16);
 *          cream box (1320 max, radius 24, 1px stroke, padding 30/24/24, gap 21) with the tabs and «تحديد الكل كمقروء»
 *          on one row, day labels, cards and pagination. Empty: shared EmptyState large (bell-off circle + «لا يوجد إشعارات», Bold 32).
 *        - Card: radius 15, 1px stroke, padding 17/18, gap 16; unread = sand card + cream 51px icon box + burgundy dot at
 *          the end; read = cream card + sand icon box. Title Bold 20 (type title), message Light 16, time Light 12:
 *          «منذ 10 دقائق» today, «أمس، 10:30 ص» before.
 *        - Texts come from the backend (Arabic). Icon and title depend on the notification type only.
 *        - Motion: the cards come in one after another when the page, tab or page number changes (not on a refetch); a
 *          read card changes color smoothly; the unread dot rings twice then stays still.
 *        - Opening one marks it as read. «تحديد الكل كمقروء» covers the unread ones on this page (no bulk endpoint); it
 *          stays in place and is disabled when this page has none (as in the empty frame).
 *        - Subscription notifications open «اشتراكاتي» (Part A).
 *        Not in the account menu (Farah, 2026-12-03), although concept §3.9-هـ lists it inside the account.
 *        Filter and page live in the URL (?status=unread&page=).
 * @data shared/notifications
 * @used-by router (/notifications), header bell
 * @spec concept §3.9-هـ, §27 · swagger Notification · Figma «الإشعارات»
 */
import "@/shared/styles/motion.css"
import "@/shared/styles/b-tokens.css"
import { EmptyState } from "@/shared/ui/EmptyState"
import {
  Bell,
  BellOff,
  CalendarDays,
  CalendarX,
  CheckCheck,
  CircleX,
  CreditCard,
  Heart,
  Package,
  type LucideIcon,
} from "lucide-react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { cn } from "@/lib/utils"
import { addDays, dayOf, formatDay, timeOf, today } from "@/shared/lib/format"
import { useMarkRead, useNotifications, useUnreadCount } from "@/shared/notifications/notifications"
import type { Notification, NotificationType } from "@/shared/types/api"
import { Pagination } from "@/shared/ui/Pagination"
import { FormAlert } from "@/shared/ui/feedback"
import { QueryGate } from "@/shared/ui/QueryGate"
import { NOTIFICATIONS_LABELS as L } from "../labels"
import { NotificationsSkeleton } from "../components/NotificationsSkeleton"

const PAGE_SIZE = 10

const ICONS: Record<NotificationType, LucideIcon> = {
  order_status_changed: Package,
  payment_requested: CreditCard,
  order_rejected: CircleX,
  subscription_delivery_upcoming: CalendarDays,
  subscription_activated: Heart,
  subscription_ended: CalendarX,
}

export function NotificationsPage() {
  const [params, setParams] = useSearchParams()
  const unreadOnly = params.get("status") === "unread"
  const page = Math.max(1, Math.trunc(Number(params.get("page"))) || 1)
  const list = useNotifications(page, PAGE_SIZE, unreadOnly)
  const unread = useUnreadCount()
  const markRead = useMarkRead()
  const navigate = useNavigate()

  const items = list.data?.data ?? []
  const unreadIds = items.filter((n) => n.status === "unread").map((n) => n.id)

  function open(n: Notification) {
    if (n.status === "unread") markRead.mutate([n.id])
    if (n.order_id) navigate(`/account/orders/${n.order_id}`)
    else if (n.subscription_id) navigate(`/account/subscriptions/${n.subscription_id}`)
  }

  const show = (unreadFilter: boolean, nextPage = 1) =>
    setParams({ ...(unreadFilter && { status: "unread" }), ...(nextPage > 1 && { page: String(nextPage) }) }, { preventScrollReset: true })

  return (
    <div className="min-h-[calc(100svh-511px)] bg-(--b-surface) pb-14">
      <Container className="m-enter max-w-[1440px] pt-6 lg:px-[60px] lg:pt-10">
        <header className="flex min-h-[120px] items-center gap-4 py-1 md:gap-5">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-brand-sand text-brand-burgundy md:size-[88px]">
            <Bell className="size-7 md:size-9" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 id="notifications-title" className="text-[28px] leading-none font-bold text-brand-burgundy md:text-[32px]">
              {L.title}
            </h1>
            <p className="mt-2.5 text-base leading-tight font-light text-(--b-text-subtle)">
              {unread ? L.unreadSubtitle(unread) : L.subtitle}
            </p>
          </div>
        </header>

        <section
          aria-labelledby="notifications-title"
          className="mt-5 flex flex-col gap-[21px] rounded-[24px] border border-(--b-stroke) bg-brand-cream px-4 pt-6 pb-5 sm:px-6 sm:pt-[30px] sm:pb-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label={L.filters} className="flex gap-1 rounded-[12px] border border-(--b-stroke) bg-brand-sand p-1">
              {([false, true] as const).map((value) => (
                <button
                  key={String(value)}
                  type="button"
                  aria-pressed={value === unreadOnly}
                  onClick={() => show(value)}
                  className={cn(
                    "m-press min-h-[37px] rounded-[12px] px-4 text-base leading-none font-light whitespace-nowrap text-(--b-text-soft) outline-none transition-colors duration-200 hover:bg-brand-cream/60 focus-visible:ring-2 focus-visible:ring-brand-orange sm:text-lg",
                    value === unreadOnly && "bg-brand-burgundy text-brand-cream hover:bg-brand-burgundy",
                  )}
                >
                  {value ? `${L.unread}${unread ? ` (${unread})` : ""}` : L.all}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={markRead.isPending || unreadIds.length === 0}
              onClick={() => markRead.mutate(unreadIds)}
              className="flex min-h-8 items-center gap-1.5 rounded-sm px-1 text-xs leading-none font-light text-brand-burgundy outline-none transition-opacity hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange disabled:pointer-events-none disabled:opacity-45 sm:text-sm"
            >
              <CheckCheck className="size-4" aria-hidden="true" />
              {L.markAll}
            </button>
          </div>
          {markRead.isError && <FormAlert>{L.markError}</FormAlert>}

          <QueryGate queries={[list]} skeleton={<NotificationsSkeleton />}>
            {() =>
              items.length === 0 ? (
                <EmptyState key={String(unreadOnly)} icon={BellOff} size="large" message={unreadOnly ? L.emptyUnread : L.empty} className="gap-4 py-6" />
              ) : (
                <div key={`${unreadOnly}-${page}`} className="flex flex-col gap-[21px]">
                  {groupByDay(items).map(([day, group]) => (
                    <section key={day} aria-label={dayTitle(day)} className="flex flex-col gap-3">
                      <h2 className="text-base leading-tight font-light text-(--b-text-subtle)">{dayTitle(day)}</h2>
                      <ul className="m-stagger flex flex-col gap-3">
                        {group.map((n) => (
                          <NotificationCard key={n.id} notification={n} onOpen={() => open(n)} />
                        ))}
                      </ul>
                    </section>
                  ))}
                  <div className="flex justify-center">
                    <Pagination label={L.pages} page={page} pages={list.data?.meta.total_pages ?? 1} onPage={(next) => show(unreadOnly, next)} />
                  </div>
                </div>
              )
            }
          </QueryGate>
        </section>
      </Container>
    </div>
  )
}

function groupByDay(items: Notification[]): [string, Notification[]][] {
  const groups = new Map<string, Notification[]>()
  for (const n of items) {
    const day = dayOf(n.created_at)
    groups.set(day, [...(groups.get(day) ?? []), n])
  }
  return [...groups]
}

function dayTitle(day: string): string {
  if (day === today()) return L.today
  if (day === addDays(today(), -1)) return L.yesterday
  return formatDay(day)
}

/** «منذ 10 دقائق» today, «أمس، 10:30 ص» on earlier days. */
function whenText(timestamp: string): string {
  const day = dayOf(timestamp)
  if (day !== today()) return L.dayTime(dayTitle(day), timeOf(timestamp))
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(timestamp).getTime()) / 60_000))
  if (minutes < 1) return L.justNow
  return minutes < 60 ? L.ago(minutes, "minute") : L.ago(Math.floor(minutes / 60), "hour")
}

function NotificationCard({ notification: n, onOpen }: { notification: Notification; onOpen: () => void }) {
  const Icon = ICONS[n.type] ?? Bell
  const unread = n.status === "unread"
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "m-press flex w-full items-start gap-4 rounded-[15px] border border-(--b-stroke) px-3.5 py-[17px] text-start outline-none transition-colors duration-300 hover:border-brand-burgundy/50 focus-visible:ring-2 focus-visible:ring-brand-orange sm:px-[18px]",
          unread ? "bg-brand-sand" : "bg-brand-cream",
        )}
      >
        <span
          className={cn(
            "grid size-[51px] shrink-0 place-items-center self-center rounded-[14px] text-brand-burgundy transition-colors duration-300",
            unread ? "bg-brand-cream" : "bg-brand-sand",
          )}
        >
          <Icon className="size-[22px]" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-lg leading-snug font-bold text-brand-ink sm:text-xl">{L.types[n.type]}</span>
          <span className="text-sm leading-snug font-light wrap-anywhere text-(--b-text-subtle) sm:text-base">{n.message}</span>
          <time dateTime={n.created_at} className="mt-0.5 text-xs leading-tight font-light text-(--b-text-subtle)">
            {whenText(n.created_at)}
          </time>
        </span>
        {unread && (
          <span className="relative mt-1.5 flex size-2 shrink-0">
            <span aria-hidden="true" className="m-ping-twice absolute inset-0 rounded-full bg-brand-burgundy" />
            <span className="relative size-2 rounded-full bg-brand-burgundy" />
            <span className="sr-only">{L.new}</span>
          </span>
        )}
      </button>
    </li>
  )
}
