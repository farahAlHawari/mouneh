/**
 * @component AudioStory
 * @feature grandma-detail
 * @purpose Play one grandma voice message with an accessible, performance-safe waveform.
 * @rules Keep the existing voice endpoint and audio element behavior. The waveform is decorative and uses real
 *        frequency data only when the file is on this site's origin, with a playback-state fallback otherwise.
 *        Why (bug 2026-12-06, no sound): routing a cross-origin file without CORS headers through Web Audio
 *        (createMediaElementSource) makes the browser output silence. The backend serves /media without CORS.
 *        - playableUrl: a backend /media file on localhost is played through the Vite /media proxy (same origin),
 *          which also fixes links saved with the wrong protocol (https://localhost:3000 while the backend is http).
 *        - «جاري تجهيز» only while the browser waits for data after play (preload="none" fires loadstart early).
 * @used-by GrandmaStory
 * @data GET /voice-messages/{voiceMessageUuid} via useVoiceMessage
 */
import { useEffect, useRef, useState } from "react"
import { Pause } from "lucide-react"
import { isNotFound, useVoiceMessage } from "../api"
import type { GrandmaDetail } from "../data"
import { cn } from "@/lib/utils"

type AudioStoryProps = {
  name: string
  audio?: GrandmaDetail["audio"][number]
}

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

const preview = "٢:٢٠ · «تيتا طبخت... وانت عليك تاكل»"
const idleHeights = [8, 12, 17, 10, 21, 14, 25, 17, 29, 20, 26, 16, 23, 12, 19, 27, 15, 21, 10, 16]

export function AudioStory({ name, audio }: AudioStoryProps) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [playbackError, setPlaybackError] = useState(false)
  const [buffering, setBuffering] = useState(false)
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  const frame = useRef<number | undefined>(undefined)
  const context = useRef<AudioContext | undefined>(undefined)
  const source = useRef<MediaElementAudioSourceNode | undefined>(undefined)
  const analyser = useRef<AnalyserNode | undefined>(undefined)
  const playingRef = useRef(false)
  const message = useVoiceMessage(audio?.uuid)
  const src = playableUrl(message.data?.audio_url)
  const loading = !src && Boolean(audio?.uuid) && (message.isPending || (message.isFetching && message.isError))
  const canRetry = !src && message.isError && !isNotFound(message.error)
  const title = message.data?.title?.trim() || audio?.title.trim() || `اسمع ${name}`
  const details = [audio?.duration, audio?.quote].filter(Boolean).join(" · ")
  const subtitle = details || (src ? "" : preview)
  const status = loading ? "جاري تحميل الرسالة الصوتية…"
    : canRetry ? "تعذّر تحميل الرسالة الصوتية. جرّب مرة ثانية."
    : !src ? "الرسالة الصوتية غير متاحة."
    : playbackError ? "تعذّر تشغيل الرسالة الصوتية. جرّب مرة ثانية."
    : buffering ? "جاري تجهيز الرسالة الصوتية…"
    : undefined

  function onPlaybackError() {
    setPlaying(false)
    setPlaybackError(true)
  }

  async function toggle() {
    if (canRetry) {
      await message.refetch()
      return
    }
    const element = ref.current
    if (!element) return
    if (!element.paused) {
      element.pause()
      return
    }
    setPlaybackError(false)
    setBuffering(false)
    if (element.error) element.load()
    try {
      await ensureAnalyser(element)
      await element.play()
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) onPlaybackError()
    }
  }

  async function ensureAnalyser(element: HTMLAudioElement) {
    if (typeof window === "undefined" || !("AudioContext" in window) || !("requestAnimationFrame" in window)) return
    // A cross-origin file without CORS would play silent through Web Audio: keep the plain element and the fallback bars.
    if (new URL(element.currentSrc || element.src, window.location.href).origin !== window.location.origin) return
    try {
      context.current ??= new AudioContext()
      if (context.current.state === "suspended") await context.current.resume()
      if (!source.current) {
        source.current = context.current.createMediaElementSource(element)
        analyser.current = context.current.createAnalyser()
        analyser.current.fftSize = 64
        analyser.current.smoothingTimeConstant = 0.82
        source.current.connect(analyser.current)
        analyser.current.connect(context.current.destination)
      }
    } catch {
      analyser.current = undefined
    }
  }

  function resetBars() {
    bars.current.forEach((bar, index) => {
      if (bar) bar.style.height = `${idleHeights[index % idleHeights.length]}px`
    })
  }

  function stopWaveform() {
    playingRef.current = false
    if (frame.current !== undefined) cancelAnimationFrame(frame.current)
    frame.current = undefined
    resetBars()
  }

  function startWaveform() {
    playingRef.current = true
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      resetBars()
      return
    }
    if (frame.current !== undefined) cancelAnimationFrame(frame.current)
    const frequency = new Uint8Array(analyser.current?.frequencyBinCount ?? 32)
    const started = performance.now()

    const draw = (now: number) => {
      if (!playingRef.current) return
      let dataAvailable = false
      if (analyser.current) {
        analyser.current.getByteFrequencyData(frequency)
        dataAvailable = frequency.some((value) => value > 0)
      }
      bars.current.forEach((bar, index) => {
        if (!bar) return
        if (dataAvailable) {
          const value = frequency[(index * 2) % frequency.length] ?? 0
          bar.style.height = `${6 + (value / 255) * 26}px`
        } else {
          const idle = idleHeights[index % idleHeights.length]
          const pulse = Math.sin((now - started) / 180 + index * 0.72) * 3
          bar.style.height = `${Math.max(6, idle * 0.45 + pulse)}px`
        }
      })
      frame.current = requestAnimationFrame(draw)
    }
    frame.current = requestAnimationFrame(draw)
  }

  useEffect(() => {
    resetBars()
    const element = ref.current
    const currentBars = bars.current
    return () => {
      playingRef.current = false
      if (frame.current !== undefined) cancelAnimationFrame(frame.current)
      frame.current = undefined
      currentBars.forEach((bar, index) => {
        if (bar) bar.style.height = `${idleHeights[index % idleHeights.length]}px`
      })
      element?.pause()
      if (context.current && context.current.state !== "closed") {
        void context.current.close()
      }
      context.current = undefined
      source.current = undefined
      analyser.current = undefined
    }
  }, [src])

  return (
    <div className="flex min-h-[61px] w-full max-w-[345px] items-center justify-center gap-3 rounded-full bg-brand-sand px-3">
      {src && (
        <audio
          ref={ref}
          src={src}
          preload="none"
          onLoadedData={() => setBuffering(false)}
          onCanPlay={() => setBuffering(false)}
          onWaiting={() => setBuffering(true)}
          onPlay={() => { setPlaying(true); setBuffering(false); startWaveform() }}
          onPause={() => { setPlaying(false); stopWaveform() }}
          onEnded={() => { setPlaying(false); setBuffering(false); stopWaveform() }}
          onEmptied={() => { setPlaying(false); stopWaveform() }}
          onError={onPlaybackError}
        />
      )}

      <button
        type="button"
        onClick={() => void toggle()}
        disabled={loading || (!src && !canRetry)}
        aria-label={playing ? "إيقاف الرسالة الصوتية" : canRetry ? "إعادة تحميل الرسالة الصوتية" : title}
        title={status}
        className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-brand-burgundy text-brand-cream transition-colors outline-none enabled:cursor-pointer enabled:hover:bg-[#5f1620] focus-visible:ring-2 focus-visible:ring-brand-burgundy/50"
      >
        {playing ? (
          <Pause aria-hidden="true" className="size-3 fill-current" />
        ) : (
          <span aria-hidden="true" className="size-2.5 translate-x-px bg-current [clip-path:polygon(0_0,100%_50%,0_100%)]" />
        )}
      </button>

      <div
        aria-hidden="true"
        className="flex h-8 w-[72px] shrink-0 items-center justify-center gap-1"
      >
        {idleHeights.map((height, index) => (
          <span
            key={index}
            ref={(node) => { bars.current[index] = node }}
            className={cn(
              "block w-[3px] origin-center rounded-full transition-[height] duration-150 motion-reduce:transition-none",
              index % 3 === 0 ? "bg-brand-burgundy" : "bg-brand-olive",
            )}
            style={{ height }}
          />
        ))}
      </div>

      <div className="flex w-[216px] min-w-0 flex-col gap-4 py-1 text-start">
        <span className="-my-1 translate-y-px truncate py-1 text-xl leading-none font-light text-brand-ink" title={title}>
          {title}
        </span>
        {subtitle && (
          <span className="-my-1 truncate py-1 text-base leading-none font-light text-[#766357]" title={subtitle}>
            {subtitle}
          </span>
        )}
      </div>
      <span role="status" className="sr-only">{status}</span>
    </div>
  )
}
