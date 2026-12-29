import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { SearchIcon, XIcon } from './icons'

/** 1. Search expand: an icon button that grows into a search field. */
export function SearchExpand({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const [open, setOpen] = useState(value !== '')
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  const close = () => {
    onChange('')
    setOpen(false)
    trigger.current?.focus()
  }

  return (
    <motion.div
      className="search"
      role="search"
      initial={false}
      animate={{ width: open ? '100%' : '44px' }}
      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
    >
      <button
        ref={trigger}
        type="button"
        className="icon-btn"
        aria-label={label}
        aria-expanded={open}
        onClick={() => {
          setOpen(true)
          input.current?.focus()
        }}
      >
        <SearchIcon />
      </button>
      <input
        ref={input}
        value={value}
        placeholder={label}
        aria-label={label}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && close()}
        onBlur={() => !value && setOpen(false)}
      />
      {open && (
        <button type="button" className="icon-btn" aria-label="Close search" onClick={close}>
          <XIcon />
        </button>
      )}
    </motion.div>
  )
}
