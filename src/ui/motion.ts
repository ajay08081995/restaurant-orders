/** One speed and one curve for every state change. styles.css has the same values as --motion. */
export const MOTION = { duration: 0.15, ease: [0.2, 0, 0, 1] } as const

/** Three effects need longer to be seen at all: the toggle's squash, the skeleton handoff and the liquid heart. */
export const SQUASH = 0.3
export const HANDOFF = 0.3
export const LIQUID = 0.6
