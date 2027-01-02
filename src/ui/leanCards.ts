import type { PointerEvent } from 'react'

const DEGREES = 9

/** Dish cards lean toward the mouse. Used on the list, so one handler serves every card. */
export function leanCards(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return
  const card = e.type === 'pointerleave' ? null : (e.target as Element).closest<HTMLElement>('.fav, .dish')
  for (const other of e.currentTarget.querySelectorAll<HTMLElement>('.leaning')) {
    if (other === card) continue
    other.classList.remove('leaning')
    other.style.removeProperty('--lean-x')
    other.style.removeProperty('--lean-y')
  }
  if (!card) return
  // Measured from the untilted layout box, so the lean does not feed back into itself.
  const list = e.currentTarget.getBoundingClientRect()
  const from = place(e.currentTarget)
  const at = place(card)
  const x = e.clientX - list.left - (at.x - from.x)
  const y = e.clientY - list.top - (at.y - from.y)
  card.classList.add('leaning')
  card.style.setProperty('--lean-y', `${(x / card.offsetWidth - 0.5) * 2 * DEGREES}deg`)
  card.style.setProperty('--lean-x', `${(0.5 - y / card.offsetHeight) * 2 * DEGREES}deg`)
}

function place(el: HTMLElement) {
  let x = 0
  let y = 0
  for (let box: HTMLElement | null = el; box; box = box.offsetParent as HTMLElement | null) {
    x += box.offsetLeft
    y += box.offsetTop
  }
  return { x, y }
}
