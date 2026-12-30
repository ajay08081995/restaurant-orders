import { useEffect, useRef, useState } from 'react'
import type { Order } from '../store/types'

/** True when a placed order is not in `seen`. The first look (`seen` is null) only learns what is already there. */
export const hasNewOrder = (seen: Set<string> | null, orders: Order[]) =>
  !!seen && orders.some((o) => o.status === 'placed' && !seen.has(o.id))

let audio: AudioContext | undefined

/** Two soft bell notes, played twice so they carry across a busy room. */
function chime(ctx: AudioContext) {
  for (const [at, pitch] of [[0, 880], [0.18, 1318.5], [0.8, 880], [0.98, 1318.5]]) {
    const start = ctx.currentTime + at
    const note = ctx.createOscillator()
    const volume = ctx.createGain()
    note.frequency.value = pitch
    volume.gain.setValueAtTime(0.0001, start)
    volume.gain.exponentialRampToValueAtTime(0.5, start + 0.015)
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.6)
    note.connect(volume).connect(ctx.destination)
    note.start(start)
    note.stop(start + 0.65)
  }
}

/**
 * Plays a chime when an order arrives. Browsers keep a page silent until someone clicks or
 * presses a key on it, so this returns true while the sound is still blocked.
 */
export function useOrderSound(orders: Order[], ready: boolean) {
  const seen = useRef<Set<string> | null>(null)
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    if (!ready || !('AudioContext' in window)) return
    const ctx = (audio ??= new AudioContext())
    const update = () => setBlocked(ctx.state !== 'running')
    const unlock = () => {
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
    }
    update()
    ctx.addEventListener('statechange', update)
    window.addEventListener('pointerup', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      ctx.removeEventListener('statechange', update)
      window.removeEventListener('pointerup', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [ready])

  useEffect(() => {
    if (!ready) {
      seen.current = null
      return
    }
    // A blocked chime is dropped, not saved up, so it never rings late.
    if (hasNewOrder(seen.current, orders) && audio?.state === 'running') chime(audio)
    seen.current = new Set([...(seen.current ?? []), ...orders.map((o) => o.id)])
  }, [orders, ready])

  return blocked
}
