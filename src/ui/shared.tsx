import { useCallback, useEffect, useState } from 'react'
import { photoOf } from '../photos'
import { StoreError } from '../store/store'

const rupees = (digits: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: digits, maximumFractionDigits: digits })
const whole = rupees(0)
const withPaise = rupees(2)
export const money = (n: number) => (Number.isInteger(n) ? whole : withPaise).format(n)

export const messageOf = (e: unknown) => {
  if (e instanceof StoreError) return e.message
  console.error(e)
  return 'Something went wrong. Please try again.'
}

/** Current time, refreshed so "5 min ago" labels stay right. */
export function useNow(every = 20_000) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), every)
    return () => clearInterval(t)
  }, [every])
  return now
}

export function ago(then: number, now: number) {
  const min = Math.floor((now - then) / 60_000)
  if (min < 1) return 'Just now'
  if (min < 60) return `${min} min ago`
  if (min < 1440) return `${Math.floor(min / 60)} h ago`
  return new Date(then).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export const OfflineBar = () => (
  <p className="offline" role="status">No connection. What you see may be out of date.</p>
)

/** Runs a store action, waits for it, and shows its message if it is refused. */
export function useAction() {
  const [error, setError] = useState('')
  const [pending, setPending] = useState(0)
  const run = useCallback(async (action: () => unknown) => {
    setPending((n) => n + 1)
    try {
      await action()
      setError('')
      return true
    } catch (e) {
      setError(messageOf(e))
      return false
    } finally {
      setPending((n) => n - 1)
    }
  }, [])
  const notice = (
    <div role="alert">
      {error && (
        <p className="notice error">
          <span>{error}</span>
          <button type="button" className="link" onClick={() => setError('')}>Dismiss</button>
        </p>
      )}
    </div>
  )
  return { run, notice, busy: pending > 0 }
}

export function Picture({ item, className = '' }: { item: { name: string; image: string }; className?: string }) {
  const photo = photoOf(item)
  return (
    <span className={`picture ${className}`} aria-hidden="true">
      {photo ? <img src={photo} alt="" loading="lazy" draggable={false} /> : item.image}
    </span>
  )
}

export const VegMark = ({ veg }: { veg: boolean }) => (
  <span className={`veg-mark ${veg ? '' : 'non'}`} role="img" aria-label={veg ? 'Veg' : 'Non-veg'} />
)
