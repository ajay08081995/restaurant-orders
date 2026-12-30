import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { MOTION } from './motion'

type Phase = 'idle' | 'busy' | 'done'
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * 7. Button to progress: collapses into a bar that fills, then becomes a tick.
 * The bar shows real waiting time, so it is the one fill longer than 150ms.
 * `action` runs while the bar fills; if it fails, the button comes back.
 */
export function ProgressButton({ label, disabled, action, onBusy, onDone, onError }: {
  label: string
  disabled?: boolean
  action: () => unknown
  onBusy: (busy: boolean) => void
  onDone: () => void
  onError: (e: unknown) => void
}) {
  const [phase, setPhase] = useState<Phase>('idle')
  const quick = useReducedMotion()
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const run = async () => {
    setPhase('busy')
    onBusy(true)
    const [result] = await Promise.allSettled([(async () => action())(), wait(quick ? 200 : 700)])
    if (!mounted.current) return
    if (result.status === 'rejected') {
      setPhase('idle')
      onBusy(false)
      onError(result.reason)
      return
    }
    setPhase('done')
    await wait(quick ? 500 : 900)
    if (mounted.current) onDone()
  }

  return (
    <div className="progress-slot">
      <motion.button
        type="button"
        className={`progress-btn ${phase}`}
        disabled={disabled || phase !== 'idle'}
        onClick={run}
        initial={false}
        animate={{ height: phase === 'busy' ? 8 : 56, width: phase === 'done' ? '56px' : '100%' }}
      >
        {phase === 'idle' && label}
        {phase === 'busy' && (
          <motion.span className="progress-fill" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 0.65, ease: [0.4, 0, 0.3, 1] }} />
        )}
        {phase === 'done' && (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <motion.path d="M5 13l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ ...MOTION, delay: 0.15 }} />
          </svg>
        )}
      </motion.button>
      <span className="sr-only" role="status">
        {phase === 'busy' ? 'Sending order' : phase === 'done' ? 'Order placed' : ''}
      </span>
    </div>
  )
}
