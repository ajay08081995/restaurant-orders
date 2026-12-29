import { useEffect, useRef, type ReactNode } from 'react'
import { XIcon } from './icons'

/** Native dialog: the browser handles focus, Escape and the backdrop. Mount to open. */
export function Modal({ title, onClose, locked, children }: { title: string; onClose: () => void; locked?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (!el.open) el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        if (!locked) onClose()
      }}
      onPointerDown={(e) => e.target === e.currentTarget && !locked && onClose()}
    >
      <div className="modal-body">
        <header className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" disabled={locked} onClick={onClose}><XIcon /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
