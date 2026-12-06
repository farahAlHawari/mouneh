/**
 * @test restingShape (useVoiceWave)
 * @purpose Each voice message keeps its own, stable waveform shape, within the bar heights the card can draw.
 */
import { describe, expect, it } from "vitest"
import { restingShape, WAVE_BARS } from "./useVoiceWave"

describe("restingShape", () => {
  it("gives one height per bar, between 16% and 100%", () => {
    const shape = restingShape("c6eb30d2-6368-4d82-ba60-503d9fe5110d")
    expect(shape).toHaveLength(WAVE_BARS)
    for (const height of shape) {
      expect(height).toBeGreaterThanOrEqual(0.16)
      expect(height).toBeLessThanOrEqual(1)
    }
  })

  it("is the same for the same recording and different for another one", () => {
    expect(restingShape("voice-a")).toEqual(restingShape("voice-a"))
    expect(restingShape("voice-a")).not.toEqual(restingShape("voice-b"))
  })

  it("is taller in the middle than at the ends, like a voice note", () => {
    const shape = restingShape("voice-a")
    const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
    const third = Math.floor(WAVE_BARS / 3)
    expect(average(shape.slice(third, 2 * third))).toBeGreaterThan(average([...shape.slice(0, 6), ...shape.slice(-6)]))
  })
})
