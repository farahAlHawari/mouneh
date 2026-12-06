/**
 * @hook useVoiceWave
 * @feature grandma-detail
 * @purpose The moving waveform of a grandma voice message: reads the real sound (Web Audio AnalyserNode) and draws it on
 *          the bars of AudioStory every frame, without React re-renders.
 * @rules - Each recording has its own resting shape (seeded from its id), like a voice note.
 *        - While playing: each bar follows one band of the sound (low notes in the middle, high ones at the ends), over
 *          its resting height, and the play button's ring grows with the loudness (--wave-level).
 *        - Web Audio only for a file on this site's origin: a cross-origin file without CORS would play silent through it
 *          (bug 2026-12-06). Otherwise (or no Web Audio) the bars breathe on a soft sine instead.
 *        - prefers-reduced-motion: the bars keep their resting shape, only the played part is colored.
 *        - The played part (data-played on the bars) follows currentTime; the AudioContext is closed on unmount.
 *        - seek(seconds): the waveform is also the seek bar (AudioStory).
 * @used-by AudioStory
 */
import { useCallback, useEffect, useMemo, useRef } from "react"

export const WAVE_BARS = 44
const VOICE_BANDS = 42

/** Resting heights (0..1) seeded from the recording id: same id, same shape. */
export function restingShape(seed: string, count = WAVE_BARS) {
  let hash = 2166136261
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  const next = () => {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507)
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909)
    return ((hash ^= hash >>> 16) >>> 0) / 4294967296
  }
  return Array.from({ length: count }, (_, index) => {
    const envelope = Math.sin((Math.PI * (index + 0.5)) / count) * 0.55 + 0.35
    return Math.min(1, Math.max(0.16, envelope * (0.55 + next() * 0.6)))
  })
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function useVoiceWave(seed: string, src: string | undefined) {
  const audio = useRef<HTMLAudioElement>(null)
  const wave = useRef<HTMLDivElement>(null)
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  const frame = useRef<number | undefined>(undefined)
  const context = useRef<AudioContext | undefined>(undefined)
  const analyser = useRef<AnalyserNode | undefined>(undefined)
  const connected = useRef(false)
  const shape = useMemo(() => restingShape(seed), [seed])

  const paintProgress = useCallback(() => {
    const element = audio.current
    const ratio = element && element.duration > 0 ? element.currentTime / element.duration : 0
    const played = Math.round(ratio * WAVE_BARS)
    bars.current.forEach((bar, index) => {
      if (bar) bar.toggleAttribute("data-played", index < played)
    })
  }, [])

  const rest = useCallback(() => {
    bars.current.forEach((bar, index) => {
      if (bar) bar.style.scale = `1 ${shape[index]}`
    })
    wave.current?.style.setProperty("--wave-level", "0")
  }, [shape])

  const stop = useCallback(() => {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current)
    frame.current = undefined
    rest()
    paintProgress()
  }, [paintProgress, rest])

  /** Connects the element to an analyser once (same origin only). */
  const connect = useCallback(async (element: HTMLAudioElement) => {
    if (connected.current || typeof window === "undefined" || !("AudioContext" in window)) return
    if (new URL(element.currentSrc || element.src, window.location.href).origin !== window.location.origin) return
    try {
      context.current ??= new AudioContext()
      if (context.current.state === "suspended") await context.current.resume()
      const source = context.current.createMediaElementSource(element)
      analyser.current = context.current.createAnalyser()
      analyser.current.fftSize = 512
      analyser.current.smoothingTimeConstant = 0.78
      source.connect(analyser.current)
      analyser.current.connect(context.current.destination)
      connected.current = true
    } catch {
      analyser.current = undefined
    }
  }, [])

  const start = useCallback(() => {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current)
    if (reducedMotion()) {
      const tick = () => {
        paintProgress()
        frame.current = requestAnimationFrame(tick)
      }
      frame.current = requestAnimationFrame(tick)
      return
    }
    // fftSize 512 → bands of ~94 Hz. Only the voice range (~90 Hz – 4 kHz, bands 1..VOICE_BANDS) is spread over the
    // bars: the first band is mostly hum, and higher bands are almost empty in speech.
    const data = new Uint8Array(analyser.current?.frequencyBinCount ?? 256)
    const bands = Math.min(VOICE_BANDS, data.length - 1)
    const half = WAVE_BARS / 2
    const started = performance.now()

    const draw = (now: number) => {
      let live = false
      if (analyser.current) {
        analyser.current.getByteFrequencyData(data)
        live = data.some((value) => value > 0)
      }
      let total = 0
      bars.current.forEach((bar, index) => {
        if (!bar) return
        let level: number
        if (live) {
          // Mirror around the middle: the strongest (low) bands in the centre, the higher ones towards the ends.
          // sqrt spreads the low bands (where most of the voice is) over more bars; the tilt lifts the weaker high ones.
          const fromCentre = Math.abs(index + 0.5 - half) / half
          const band = 1 + Math.min(bands - 1, Math.floor(Math.sqrt(fromCentre) * bands))
          level = Math.min(1, ((data[band] ?? 0) / 255) ** 1.25 * (1 + fromCentre * 1.4))
        } else {
          level = (Math.sin((now - started) / 170 + index * 0.55) + 1) / 2 * 0.55
        }
        total += level
        bar.style.scale = `1 ${Math.min(1, Math.max(0.12, shape[index] * 0.28 + level * 0.88))}`
      })
      wave.current?.style.setProperty("--wave-level", (total / WAVE_BARS).toFixed(3))
      paintProgress()
      frame.current = requestAnimationFrame(draw)
    }
    frame.current = requestAnimationFrame(draw)
  }, [paintProgress, shape])

  useEffect(() => {
    rest()
    return () => {
      if (frame.current !== undefined) cancelAnimationFrame(frame.current)
      frame.current = undefined
      if (context.current && context.current.state !== "closed") void context.current.close()
      context.current = undefined
      analyser.current = undefined
      connected.current = false
    }
  }, [src, rest])

  /** Moves playback to `seconds` (clamped) and recolors the played part; returns the new time. */
  const seek = useCallback((seconds: number) => {
    const element = audio.current
    if (!element || !(element.duration > 0)) return undefined
    element.currentTime = Math.min(element.duration, Math.max(0, seconds))
    paintProgress()
    return element.currentTime
  }, [paintProgress])

  return { audioRef: audio, cardRef: wave, barsRef: bars, shape, connect, start, stop, paintProgress, seek }
}
