import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from 'motion/react'
import { createContext, useContext, useRef, type ReactNode } from 'react'

const Tilt = createContext<MotionValue<number> | null>(null)

/** 8. Velocity tilt: a sideways row whose cards lean with how fast it moves. */
export function TiltRow({ children, label }: { children: ReactNode; label: string }) {
  const row = useRef<HTMLDivElement>(null)
  const { scrollX } = useScroll({ container: row })
  const velocity = useVelocity(scrollX)
  const tilt = useSpring(useTransform(velocity, [-1800, 1800], [-18, 18]), { stiffness: 220, damping: 22 })

  // Touch scrolls natively; this lets a mouse drag the row too.
  const drag = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const el = row.current!
    const startX = e.clientX
    const startScroll = el.scrollLeft
    let moved = false
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - startX
      if (Math.abs(dx) > 5) moved = true
      if (moved) el.scrollLeft = startScroll - dx
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      if (!moved) return
      const swallow = (ev: MouseEvent) => {
        ev.stopPropagation()
        ev.preventDefault()
      }
      el.addEventListener('click', swallow, { capture: true, once: true })
      setTimeout(() => el.removeEventListener('click', swallow, { capture: true }), 0)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  return (
    <Tilt.Provider value={tilt}>
      <div ref={row} className="tilt-row" role="group" aria-label={label} onPointerDown={drag}>
        {children}
      </div>
    </Tilt.Provider>
  )
}

export function TiltCard({ children }: { children: ReactNode }) {
  const tilt = useContext(Tilt)
  const still = useReducedMotion()
  return (
    <motion.div className="tilt-card" style={still || !tilt ? undefined : { rotateY: tilt, transformPerspective: 600 }}>
      {children}
    </motion.div>
  )
}
