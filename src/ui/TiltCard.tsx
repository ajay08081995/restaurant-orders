import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, useMotionValue, type MotionValue } from 'motion/react'
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react'

const Tilt = createContext<{ scrollX: MotionValue<number>; lean: MotionValue<number> } | null>(null)

/** How far a card turns at the edge of the row, in degrees. */
const TURN = 38

/** 8. Velocity tilt: a 3D carousel. Cards turn away near its edges and lean with how fast it moves. */
export function TiltRow({ children, label }: { children: ReactNode; label: string }) {
  const row = useRef<HTMLDivElement>(null)
  const { scrollX } = useScroll({ container: row })
  const velocity = useVelocity(scrollX)
  const lean = useSpring(useTransform(velocity, [-1800, 1800], [-18, 18]), { stiffness: 220, damping: 22 })

  const tilt = useMemo(() => ({ scrollX, lean }), [scrollX, lean])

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
  if (still || !tilt) return <div className="tilt-card">{children}</div>
  return <TurningCard {...tilt}>{children}</TurningCard>
}

function TurningCard({ scrollX, lean, children }: { scrollX: MotionValue<number>; lean: MotionValue<number>; children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null)
  // Where the card sits when the row is not scrolled: -1 is the row's left edge, 1 its right edge.
  const rest = useMotionValue(0)
  const half = useMotionValue(1)
  useEffect(() => {
    const el = card.current!
    const row = el.parentElement!
    const measure = () => {
      half.set(row.clientWidth / 2 || 1)
      rest.set(el.offsetLeft - row.offsetLeft + el.offsetWidth / 2)
    }
    const sized = new ResizeObserver(measure)
    sized.observe(row)
    return () => sized.disconnect()
  }, [rest, half])

  // Cards well inside the row stay flat, so they are easy to read and tap.
  const away = useTransform(() => {
    const from = (rest.get() - scrollX.get()) / half.get() - 1
    return Math.sign(from) * Math.min(1, Math.max(0, Math.abs(from) - 0.5) / 0.7)
  })
  const rotateY = useTransform(() => away.get() * -TURN + lean.get())
  const scale = useTransform(() => 1 - Math.abs(away.get()) * 0.1)
  return (
    <motion.div ref={card} className="tilt-card" style={{ rotateY, scale, transformPerspective: 700 }}>
      {children}
    </motion.div>
  )
}
