import { motion } from 'motion/react'
import { MOTION, SQUASH } from './motion'

/** 4. Toggle squash: the thumb stretches as it travels and squashes on landing. */
export function SquashToggle({ checked, onChange, label, hideLabel }: { checked: boolean; onChange: (v: boolean) => void; label: string; hideLabel?: boolean }) {
  // Motion skips keyframes equal to the last ones, so on and off must differ slightly.
  const stretch = checked ? 1.45 : 1.44
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="toggle"
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-track">
        <motion.span
          className="toggle-thumb"
          initial={false}
          animate={{ x: checked ? 20 : 0, scaleX: [1, stretch, 0.8, 1], scaleY: [1, 1.09 / stretch, 1.12, 1] }}
          transition={{ duration: SQUASH, times: [0, 0.4, 0.75, 1], x: MOTION }}
          style={{ originX: checked ? 1 : 0 }}
        />
      </span>
      {!hideLabel && <span>{label}</span>}
    </button>
  )
}
