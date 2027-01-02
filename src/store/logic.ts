// Rules shared by both storage backends. Nothing here reads or writes data.
import type { MenuItem, Order, OrderStatus, State } from './types'

/** An error whose message is safe to show to the user. */
export class StoreError extends Error {}

export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('')

const round = (n: number) => Math.round(n * 100) / 100

export const FLOW: OrderStatus[] = ['placed', 'accepted', 'preparing', 'ready', 'served']

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: 'Placed',
  accepted: 'Accepted',
  preparing: 'Preparing',
  ready: 'Ready',
  served: 'Served',
  cancelled: 'Cancelled',
}

export const nextStatus = (s: OrderStatus): OrderStatus | undefined =>
  s === 'cancelled' ? undefined : FLOW[FLOW.indexOf(s) + 1]

export const isClosed = (o: Order) => o.status === 'cancelled' || (o.status === 'served' && o.paid)

export const canCancel = (o: Order) => !o.paid && o.status !== 'served' && o.status !== 'cancelled'

const CANCELLED_VISIBLE_MS = 30 * 60_000

/** Cancelled orders stay visible for a while so the guest finds out. */
export const visibleToCustomer = (o: Order, now = Date.now()) =>
  o.status === 'cancelled' ? now - (o.cancelledAt ?? 0) < CANCELLED_VISIBLE_MS : !isClosed(o)

export const cartTotal = (lines: { price: number; qty: number }[]) =>
  round(lines.reduce((sum, l) => sum + l.price * l.qty, 0))

export const nextTableNumber = (s: State) => Math.max(0, ...s.tables.map((t) => t.number)) + 1

export type MenuItemInput = Omit<MenuItem, 'id'> & { id?: string }

/** Tidies an item from the form, or throws with the reason it is not valid. */
export function checkItem(input: MenuItemInput): Omit<MenuItem, 'id'> {
  const item = {
    name: input.name.trim(),
    description: input.description.trim(),
    category: input.category.trim(),
    image: input.image.trim() || '🍽️',
    price: round(input.price),
    isVeg: input.isVeg,
    available: input.available,
  }
  if (!item.name) throw new StoreError('Enter an item name.')
  if (!item.category) throw new StoreError('Enter a category.')
  if (!(item.price > 0)) throw new StoreError('Enter a price above ₹0.')
  return item
}

/** Tidies a mobile number to +countrycode form. Empty is allowed: giving one is optional. */
export function cleanPhone(typed = ''): string | undefined {
  if (!typed.trim()) return undefined
  const digits = typed.replace(/\D/g, '')
  if (typed.trim().startsWith('+') && /^[1-9]\d{7,14}$/.test(digits)) return `+${digits}`
  const local = digits.replace(/^(0|91)(?=\d{10}$)/, '')
  if (/^[6-9]\d{9}$/.test(local)) return `+91${local}`
  throw new StoreError('Enter a 10-digit mobile number, or leave it empty.')
}

export function checkTableNumber(s: State, number: number) {
  if (!Number.isInteger(number) || number < 1 || number > 9999) {
    throw new StoreError('Enter a table number between 1 and 9999.')
  }
  if (s.tables.some((t) => t.number === number)) throw new StoreError(`Table ${number} already exists.`)
}

/** `from` is the status the owner was looking at, so two screens cannot skip a step. */
export function advanced(o: Order, from: OrderStatus): OrderStatus {
  const next = nextStatus(o.status)
  if (o.status !== from || !next) {
    throw new StoreError(`Order ${o.number} is already ${STATUS_LABEL[o.status].toLowerCase()}.`)
  }
  return next
}

export function checkCancel(o: Order) {
  if (!canCancel(o)) throw new StoreError(`Order ${o.number} can no longer be cancelled.`)
}

/** Guests may cancel until the kitchen starts on the order. */
export const guestCanCancel = (o: Order) => !o.paid && (o.status === 'placed' || o.status === 'accepted')

export function checkGuestCancel(o: Order) {
  if (o.status === 'cancelled') throw new StoreError(`Order ${o.number} is already cancelled.`)
  if (!guestCanCancel(o)) {
    throw new StoreError(`Order ${o.number} is already being prepared or paid. Please ask our staff to cancel it.`)
  }
}

export function checkPay(o: Order) {
  if (o.status === 'cancelled') throw new StoreError('A cancelled order cannot be paid.')
}

export const TABLE_BUSY = 'This table has an order that is not served and paid yet.'
