import type { MouseEvent } from 'react'

/**
 * When a dish is added, a copy of its photo turns over in 3D and drops into the order bar.
 * Used on the whole menu, so one click handler serves every card.
 */
export function flyToOrder(e: MouseEvent<HTMLElement>) {
  const button = (e.target as Element).closest('.add, .stepper button:last-child')
  const picture = button?.closest('.dish, .tilt-card')?.querySelector<HTMLElement>('.picture')
  if (!picture || matchMedia('(prefers-reduced-motion: reduce)').matches) return

  // Sized from the layout, because the card itself may be tilted.
  const at = picture.getBoundingClientRect()
  const width = picture.offsetWidth
  const height = picture.offsetHeight
  const left = at.left + at.width / 2 - width / 2
  const top = at.top + at.height / 2 - height / 2
  const copy = picture.cloneNode(true) as HTMLElement
  copy.classList.add('flying')
  Object.assign(copy.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` })
  document.body.append(copy)

  const x = innerWidth / 2 - (left + width / 2)
  const y = innerHeight - 44 - (top + height / 2)
  const pose = (dx: number, dy: number, turn: number, lean: number, scale: number) =>
    `perspective(900px) translate3d(${dx}px, ${dy}px, 0) rotateX(${lean}deg) rotateY(${turn}deg) scale(${scale})`
  const flight = copy.animate(
    [
      { transform: pose(0, 0, 0, 0, 1), opacity: 1, easing: 'cubic-bezier(0.2, 0, 0.4, 1)' },
      { transform: pose(x * 0.25, Math.min(-48, y * 0.1), 150, -18, 0.72), opacity: 1, offset: 0.4, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
      { transform: pose(x, y, 360, 30, 0.14), opacity: 0.6 },
    ],
    { duration: 620 },
  )
  flight.onfinish = () => {
    copy.remove()
    document.querySelector('.cart-bar')?.animate({ scale: ['1', '1.04', '1'] }, { duration: 260, easing: 'ease-out' })
  }
  flight.oncancel = () => copy.remove()
}
