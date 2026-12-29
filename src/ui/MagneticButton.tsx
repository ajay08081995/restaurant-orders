import { motion, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'

const REACH = 60

/** 6. Magnetic button: leans toward a nearby mouse pointer; on touch it just presses in. */
export function MagneticButton({ children, className = '', ...props }: { children: ReactNode; className?: string; onClick?: () => void; type?: 'button' | 'submit' }) {
  const anchor = useRef<HTMLSpanElement>(null)
  const still = useReducedMotion()
  const x = useSpring(0, { stiffness: 260, damping: 18 })
  const y = useSpring(0, { stiffness: 260, damping: 18 })

  useEffect(() => {
    if (still) return
    const release = () => {
      x.set(0)
      y.set(0)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = anchor.current!.getBoundingClientRect()
      const near = e.clientX > r.left - REACH && e.clientX < r.right + REACH && e.clientY > r.top - REACH && e.clientY < r.bottom + REACH
      if (!near) return release()
      x.set(Math.max(-14, Math.min(14, (e.clientX - (r.left + r.width / 2)) * 0.18)))
      y.set(Math.max(-10, Math.min(10, (e.clientY - (r.top + r.height / 2)) * 0.25)))
    }
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', release)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', release)
    }
  }, [still, x, y])

  return (
    <span ref={anchor} className={`magnet ${className}`}>
      <motion.button type="button" className="btn primary" style={{ x, y }} whileTap={{ scale: 0.96 }} {...props}>
        {children}
      </motion.button>
    </span>
  )
}
