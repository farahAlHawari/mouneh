/**
 * @component AudioStory
 * @feature grandma-detail
 * @purpose One grandma voice message as part of the design: a sand card with the play button, the title and a waveform
 *          that moves with her voice while it plays (feature 3, branch feat/web-b-voice-wave, 2026-12-06).
 * @rules - Keep the existing voice endpoint (useVoiceMessage) and the loading / retry / unavailable / error states.
 *        - Waveform (useVoiceWave): each recording has its own resting shape; while playing every bar follows the real
 *          sound, the played part turns burgundy, and the ring around the play button grows with her voice.
 *        - The waveform is the seek bar: click / drag on it, or keyboard (role="slider": arrows ±5s, Home / End).
 *          RTL: the start (right) is the beginning of the message.
 *        - One message at a time on the page: starting one pauses the others (window event "mouneh:voice-play").
 *        - playableUrl: a backend /media file on localhost plays through the Vite /media proxy (same origin), which
 *          lets Web Audio read it and fixes links saved as https://localhost:3000 (backend is http). Bug 2026-12-06:
 *          a cross-origin file without CORS played silent through Web Audio.
 *        - The <audio> element is keyed by src: an element can be wired to Web Audio only once.
 *        - prefers-reduced-motion: no bar or ring movement, only the played part is colored.
 * @used-by GrandmaStory
 * @data GET /voice-messages/{voiceMessageUuid} via useVoiceMessage
 */
import { useEffect, useState, type KeyboardEvent, type PointerEvent } from "react"
import { Pause } from "lucide-react"
import { isNotFound, useVoiceMessage } from "../api"
import type { GrandmaDetail } from "../data"
import { cn } from "@/lib/utils"
import { useVoiceWave, WAVE_BARS } from "./useVoiceWave"
import "./voice-wave.css"

type AudioStoryProps = {
  name: string
  audio?: GrandmaDetail["audio"][number]
}

const PLAY_EVENT = "mouneh:voice-play"
const preview = "٢:٢٠ · «تيتا طبخت... وانت عليك تاكل»"

/** Backend /media files on localhost go through the dev server's /media proxy (same origin, any saved protocol). */
function playableUrl(raw?: string) {
  const value = raw?.trim()
  if (!value || typeof window === "undefined") return value || undefined
  try {
    const url = new URL(value, window.location.href)
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1"
    if (import.meta.env.DEV && local && url.origin !== window.location.origin && url.pathname.startsWith("/media/")) {
      return `${url.pathname}${url.search}`
    }
    return url.href
  } catch {
    return value
  }
}

function clock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00"
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`
}

export function AudioStory({ name, audio }: AudioStoryProps) {
  const [playing, setPlaying] = useState(false)
  const [playbackError, setPlaybackError] = useState(false)
  const [buffering, setBuffering] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const message = useVoiceMessage(audio?.uuid)
  const src = playableUrl(message.data?.audio_url)
  const { audioRef, cardRef, barsRef, shape, connect, start, stop, paintProgress, seek } = useVoiceWave(audio?.uuid ?? name, src)
  const loading = !src && Boolean(audio?.uuid) && (message.isPending || (message.isFetching && message.isError))
  const canRetry = !src && message.isError && !isNotFound(message.error)
  const title = message.data?.title?.trim() || audio?.title.trim() || `اسمع ${name}`
  const quote = audio?.quote?.trim()
  const subtitle = quote ? `«${quote.replace(/^«|»$/g, "")}»` : src ? "" : preview
  const total = Number.isFinite(duration) ? duration : 0
  const status = loading ? "جاري تحميل الرسالة الصوتية…"
    : canRetry ? "تعذّر تحميل الرسالة الصوتية. جرّب مرة ثانية."
    : !src ? "الرسالة الصوتية غير متاحة."
    : playbackError ? "تعذّر تشغيل الرسالة الصوتية. جرّب مرة ثانية."
    : buffering ? "جاري تجهيز الرسالة الصوتية…"
    : undefined

  // Another message started: this one stops.
  useEffect(() => {
    const onOtherPlay = (event: Event) => {
      const element = audioRef.current
      if (element && (event as CustomEvent<HTMLAudioElement>).detail !== element && !element.paused) element.pause()
    }
    window.addEventListener(PLAY_EVENT, onOtherPlay)
    return () => window.removeEventListener(PLAY_EVENT, onOtherPlay)
  }, [audioRef])

  async function toggle() {
    if (canRetry) {
      await message.refetch()
      return
    }
    const element = audioRef.current
    if (!element) return
    if (!element.paused) {
      element.pause()
      return
    }
    setPlaybackError(false)
    setBuffering(false)
    if (element.error) element.load()
    try {
      await connect(element)
      await element.play()
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setPlaying(false)
        setPlaybackError(true)
      }
    }
  }

  function seekTo(seconds: number) {
    const next = seek(seconds)
    if (next !== undefined) setTime(next)
  }

  function seekFromPointer(event: PointerEvent<HTMLDivElement>) {
    const element = audioRef.current
    if (!element || !(element.duration > 0)) return
    const box = event.currentTarget.getBoundingClientRect()
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const ratio = (rtl ? box.right - event.clientX : event.clientX - box.left) / box.width
    seekTo(ratio * element.duration)
  }

  function onSliderKey(event: KeyboardEvent<HTMLDivElement>) {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const forward = rtl ? "ArrowLeft" : "ArrowRight"
    const back = rtl ? "ArrowRight" : "ArrowLeft"
    const moves: Record<string, number> = { [forward]: time + 5, ArrowUp: time + 5, [back]: time - 5, ArrowDown: time - 5, Home: 0, End: total }
    if (!(event.key in moves)) return
    event.preventDefault()
    seekTo(moves[event.key])
  }

  const clockText = playing || time > 0 ? `${clock(time)} / ${clock(total)}` : total ? clock(total) : audio?.duration

  return (
    <div
      ref={cardRef}
      data-playing={playing || undefined}
      className="voice-card flex w-full max-w-[520px] items-center gap-3 rounded-[28px] bg-brand-sand p-3 sm:gap-4 sm:p-4"
    >
      {src && (
        <audio
          key={src}
          ref={audioRef}
          src={src}
          preload="metadata"
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onDurationChange={(event) => setDuration(event.currentTarget.duration)}
          onTimeUpdate={(event) => { setTime(event.currentTarget.currentTime); paintProgress() }}
          onWaiting={() => setBuffering(true)}
          onCanPlay={() => setBuffering(false)}
          onPlay={(event) => {
            setPlaying(true)
            setBuffering(false)
            window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: event.currentTarget }))
            start()
          }}
          onPause={() => { setPlaying(false); stop() }}
          onEnded={() => { setPlaying(false); setBuffering(false); stop() }}
          onEmptied={() => { setPlaying(false); stop() }}
          onError={() => { setPlaying(false); setPlaybackError(true) }}
        />
      )}

      <button
        type="button"
        onClick={() => void toggle()}
        disabled={loading || (!src && !canRetry)}
        aria-label={playing ? `إيقاف ${title}` : canRetry ? "إعادة تحميل الرسالة الصوتية" : `تشغيل ${title}`}
        title={status}
        className="voice-play relative grid size-12 shrink-0 place-items-center rounded-full bg-brand-burgundy text-brand-cream outline-none enabled:cursor-pointer enabled:hover:bg-[#5f1620] focus-visible:ring-2 focus-visible:ring-brand-orange disabled:opacity-60 sm:size-[52px]"
      >
        <span aria-hidden="true" className="voice-ring absolute inset-0 rounded-full bg-brand-burgundy/25" />
        <span aria-hidden="true" className={cn("relative", buffering && "animate-pulse")}>
          {playing ? (
            <Pause className="size-5 fill-current" />
          ) : (
            <span className="block size-4 translate-x-0.5 bg-current [clip-path:polygon(0_0,100%_50%,0_100%)]" />
          )}
        </span>
      </button>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="truncate text-lg leading-tight font-normal text-brand-ink" title={title}>{title}</span>
          {clockText && <span dir="ltr" className="shrink-0 text-sm text-[#766357] tabular-nums">{clockText}</span>}
        </div>

        <div
          role="slider"
          tabIndex={src ? 0 : -1}
          aria-label={`موضع ${title}`}
          aria-valuemin={0}
          aria-valuemax={Math.round(total)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${clock(time)} من ${clock(total)}`}
          aria-disabled={!src || !total || undefined}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            seekFromPointer(event)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) seekFromPointer(event)
          }}
          onKeyDown={onSliderKey}
          className="voice-wave flex h-11 cursor-pointer touch-none items-center gap-[3px] rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-orange aria-disabled:cursor-default"
        >
          {Array.from({ length: WAVE_BARS }, (_, index) => (
            <span
              key={index}
              aria-hidden="true"
              ref={(node) => { barsRef.current[index] = node }}
              className="voice-bar h-full min-w-0 flex-1 rounded-full bg-brand-burgundy/25 data-played:bg-brand-burgundy"
              style={{ scale: `1 ${shape[index]}` }}
            />
          ))}
        </div>

        {subtitle && <span className="truncate text-sm font-light text-[#766357]" title={subtitle}>{subtitle}</span>}
      </div>
      <span role="status" className="sr-only">{status}</span>
    </div>
  )
}
