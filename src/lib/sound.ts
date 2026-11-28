/**
 * Short beep cues generated with the Web Audio API (no audio files to ship).
 * Playback always goes through the browser's active audio output, so it
 * reaches headphones/Bluetooth the same way any other page audio would.
 *
 * `unlockAudio` must be called from a real user gesture (a tap/click) before
 * the first cue, since mobile browsers block audio until one fires.
 */

type WindowWithWebkitAudio = typeof window & { webkitAudioContext?: typeof AudioContext }

let ctx: AudioContext | null = null

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext
  if (!Ctor) return null
  if (!ctx) ctx = new Ctor()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function unlockAudio(): void {
  getContext()
}

function tone(frequency: number, startOffset: number, duration: number, volume = 0.22) {
  const audioCtx = getContext()
  if (!audioCtx) return
  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()
  osc.type = 'sine'
  osc.frequency.value = frequency
  const start = audioCtx.currentTime + startOffset
  const stop = start + duration
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + 0.015)
  gain.gain.linearRampToValueAtTime(0, stop)
  osc.connect(gain)
  gain.connect(audioCtx.destination)
  osc.start(start)
  osc.stop(stop + 0.02)
}

/** Played when a set begins. */
export function playSetStart(): void {
  tone(880, 0, 0.16)
  tone(880, 0.2, 0.16)
}

/** Played when rest begins. */
export function playRestStart(): void {
  tone(520, 0, 0.22)
  tone(380, 0.24, 0.28)
}

/** Played when rest ends and the next set should begin. */
export function playRestEnd(): void {
  tone(660, 0, 0.14)
  tone(880, 0.16, 0.14)
  tone(1040, 0.32, 0.24)
}

/** Played once the whole workout is complete. */
export function playWorkoutComplete(): void {
  tone(660, 0, 0.16)
  tone(880, 0.18, 0.16)
  tone(990, 0.36, 0.16)
  tone(1320, 0.54, 0.45)
}
