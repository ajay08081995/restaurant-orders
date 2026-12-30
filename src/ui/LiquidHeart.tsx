import { motion } from 'motion/react'
import { useId } from 'react'
import { LIQUID } from './motion'

const HEART = 'M12 20.6 4.3 13A5.1 5.1 0 0 1 11.5 5.8l.5.5.5-.5A5.1 5.1 0 0 1 19.7 13Z'
const WAVE = 'M-24 2 Q-18 -1.5 -12 2 T0 2 T12 2 T24 2 T36 2 T48 2 V30 H-24Z'

/** 10. Liquid heart: fills from the bottom with a moving wave, and drains when undone. */
export function LiquidHeart({ liked, onToggle, name }: { liked: boolean; onToggle: () => void; name: string }) {
  const clip = useId()
  return (
    <motion.button type="button" className="heart" aria-pressed={liked} aria-label={`Save ${name}`} onClick={onToggle} whileTap={{ scale: 0.82 }}>
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <clipPath id={clip}><path d={HEART} /></clipPath>
        <g clipPath={`url(#${clip})`}>
          <motion.g initial={false} animate={{ y: liked ? 0 : 23 }} transition={{ duration: LIQUID, ease: [0.3, 0, 0.3, 1] }}>
            <motion.path
              d={WAVE}
              fill="var(--chilli)"
              initial={false}
              animate={{ x: liked ? 24 : 0 }}
              transition={{ duration: LIQUID, ease: 'linear' }}
            />
          </motion.g>
        </g>
        <path d={HEART} fill="none" stroke={liked ? 'var(--chilli)' : 'currentColor'} strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
    </motion.button>
  )
}
