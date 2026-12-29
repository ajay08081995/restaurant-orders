import { useEffect, useRef, useState } from 'react'

const HOLD_MS = 900

/**
 * 9. Hold to confirm: fires only after a full press with pointer, Space or Enter.
 * Screen readers send a bare click, so for them a second press confirms.
 */
export function HoldButton({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const [holding, setHolding] = useState(false)
  const [hint, setHint] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pointer = useRef(false)
  useEffect(() => () => clearTimeout(timer.current), [])

  const start = () => {
    clearTimeout(timer.current)
    setHolding(true)
    timer.current = setTimeout(() => {
      timer.current = undefined
      setHolding(false)
      onConfirm()
    }, HOLD_MS)
  }
  const stop = () => {
    if (!timer.current) return
    clearTimeout(timer.current)
    timer.current = undefined
    setHolding(false)
    setHint('Keep holding')
  }

  return (
    <button
      type="button"
      className={`hold ${holding ? 'is-holding' : ''}`}
      style={{ '--hold': `${HOLD_MS}ms` } as React.CSSProperties}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        pointer.current = true
        start()
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key !== ' ' && e.key !== 'Enter') return
        e.preventDefault()
        if (!e.repeat) start()
      }}
      onKeyUp={(e) => {
        if (e.key !== ' ' && e.key !== 'Enter') return
        e.preventDefault()
        stop()
      }}
      onBlur={stop}
      onClick={() => {
        if (pointer.current) {
          pointer.current = false
          return
        }
        if (hint === 'Press again to confirm') onConfirm()
        else setHint('Press again to confirm')
      }}
    >
      <span className="hold-fill" />
      <span className="hold-label" aria-live="polite">{hint && !holding ? `${label} · ${hint}` : label}</span>
    </button>
  )
}
