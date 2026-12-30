import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { HANDOFF } from './motion'

/**
 * 2. Skeleton handoff: the real content is laid out from the start and the
 * placeholder sits exactly on top, so swapping them cannot shift the page.
 */
export function SkeletonHandoff({ ready, index = 0, children }: { ready: boolean; index?: number; children: ReactNode }) {
  const transition = { duration: HANDOFF, delay: Math.min(index, 8) * 0.04 }
  return (
    <div className="handoff">
      <motion.div
        className="handoff-content"
        inert={!ready}
        initial={false}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 8 }}
        transition={transition}
      >
        {children}
      </motion.div>
      <AnimatePresence initial={false}>
        {!ready && (
          <motion.div className="skeleton" aria-hidden="true" exit={{ opacity: 0 }} transition={transition}>
            <span className="sk-image" />
            <span className="sk-lines"><i /><i /><i /></span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
