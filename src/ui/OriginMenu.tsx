import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { DotsIcon } from './icons'

/** 5. Origin-aware menu: opens where there is room and grows out of its button. */
export function OriginMenu({ label, children }: { label: string; children: (close: () => void) => ReactNode }) {
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [place, setPlace] = useState<CSSProperties | null>(null)

  const close = () => {
    setPlace(null)
    trigger.current?.focus({ preventScroll: true })
  }

  const open = () => {
    const r = trigger.current!.getBoundingClientRect()
    const up = window.innerHeight - r.bottom < 240 && r.top > 240
    const alignRight = r.left > window.innerWidth / 2
    setPlace({
      ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }),
      ...(alignRight ? { right: document.documentElement.clientWidth - r.right } : { left: r.left }),
      transformOrigin: `${alignRight ? 'calc(100% - 22px)' : '22px'} ${up ? '100%' : '0%'}`,
    })
  }

  useEffect(() => {
    if (!place) return
    panel.current?.querySelector<HTMLElement>('button, a')?.focus({ preventScroll: true })
    const dismiss = () => setPlace(null)
    // Small scroll and resize events (a phone's address bar hiding, a list updating)
    // must not interrupt someone who is holding a button in the menu.
    const from = trigger.current!.getBoundingClientRect()
    const dismissIfMoved = () => {
      const to = trigger.current?.getBoundingClientRect()
      if (!to || Math.abs(to.top - from.top) + Math.abs(to.left - from.left) > 24) dismiss()
    }
    const outside = (e: PointerEvent) => {
      const target = e.target as Node
      if (!panel.current?.contains(target) && !trigger.current?.contains(target)) dismiss()
    }
    document.addEventListener('pointerdown', outside)
    window.addEventListener('scroll', dismissIfMoved, { passive: true })
    window.addEventListener('resize', dismissIfMoved)
    return () => {
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('scroll', dismissIfMoved)
      window.removeEventListener('resize', dismissIfMoved)
    }
  }, [place])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault()
      close()
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const items = [...panel.current!.querySelectorAll<HTMLElement>('button, a')]
      const i = items.indexOf(document.activeElement as HTMLElement)
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
    }
  }

  return (
    <>
      <button ref={trigger} type="button" className="icon-btn" aria-label={label} aria-expanded={!!place} onClick={() => (place ? close() : open())}>
        <DotsIcon />
      </button>
      {createPortal(
        <AnimatePresence>
          {place && (
            <motion.div
              ref={panel}
              className="menu"
              role="group"
              aria-label={label}
              style={place}
              onKeyDown={onKeyDown}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
              transition={{ type: 'spring', stiffness: 520, damping: 32 }}
            >
              {children(close)}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
