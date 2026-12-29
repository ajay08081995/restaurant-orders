import { motion } from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'

type Tab = { id: string; label: string; count?: number }

/** 3. Tab pill glide: one highlight slides and resizes between tabs. */
export function TabPills({ tabs, value, onChange, label }: { tabs: Tab[]; value: string; onChange: (id: string) => void; label: string }) {
  const list = useRef<HTMLDivElement>(null)
  const [pill, setPill] = useState<{ x: number; width: number } | null>(null)

  useLayoutEffect(() => {
    const el = list.current!
    const measure = () => {
      const active = el.querySelector<HTMLElement>('[aria-pressed="true"]')
      setPill(active && { x: active.offsetLeft, width: active.offsetWidth })
    }
    measure()
    const watcher = new ResizeObserver(measure)
    for (const child of el.querySelectorAll('button')) watcher.observe(child)
    return () => watcher.disconnect()
  }, [value, tabs.map((t) => t.id).join()])

  return (
    <div className="tabs" role="group" aria-label={label} ref={list}>
      {pill && (
        <motion.span
          className="tab-pill"
          initial={false}
          animate={pill}
          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
        />
      )}
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={t.id === value}
          onClick={(e) => {
            onChange(t.id)
            const tab = e.currentTarget
            const strip = list.current!
            strip.scrollTo({ left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' })
          }}
        >
          {t.label}
          {!!t.count && <span className="tab-count">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}
