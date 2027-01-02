// Storage backend used when no Firebase keys are set: everything stays in this browser.
import { useSyncExternalStore } from 'react'
import type { Access, FreeTables } from './backend'
import {
  advanced, cartTotal, checkCancel, checkGuestCancel, checkItem, checkPay, checkTableNumber, cleanPhone, isClosed, newId, StoreError, TABLE_BUSY,
  type MenuItemInput,
} from './logic'
import { seedState } from './seed'
import type { Order, OrderStatus, State } from './types'

const KEY = 'restaurant.v1'

function save(state: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    throw new StoreError('This browser could not save the change. Its storage may be full or turned off.')
  }
}

function read(): State {
  const raw = localStorage.getItem(KEY)
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed?.tables) && Array.isArray(parsed?.menu) && Array.isArray(parsed?.orders)) {
        return { ...parsed, favourites: parsed.favourites ?? [], carts: parsed.carts ?? {} }
      }
    } catch {
      // Falls through to the backup below.
    }
    localStorage.setItem(`${KEY}.damaged`, raw)
  }
  const fresh = seedState(newId)
  save(fresh)
  return fresh
}

let snapshot: State | null = null
const listeners = new Set<() => void>()

export const getState = () => (snapshot ??= read())

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const publish = (state: State) => {
  snapshot = state
  listeners.forEach((l) => l())
}

// Fires only in the *other* tabs, which is how they stay in sync.
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) publish(read())
})

/** Always starts from what is saved now, so another tab's change is never overwritten. */
function mutate(change: (current: State) => State) {
  const next = change(read())
  save(next)
  publish(next)
}

export const cloud = false

const READY: Access = { status: 'ready', offline: false }
const MISSING: Access = { status: 'missing', offline: false }

export const useTableAccess = (tableId: string): Access =>
  useSyncExternalStore(subscribe, getState).tables.some((t) => t.id === tableId) ? READY : MISSING

export const useOwnerAccess = (): Access => READY

export const useMenu = () => useSyncExternalStore(subscribe, getState).menu

export function useFreeTables(): FreeTables {
  const s = useSyncExternalStore(subscribe, getState)
  const busy = new Set(s.orders.filter((o) => !isClosed(o)).map((o) => o.tableId))
  return { status: 'ready', tables: s.tables.map((t) => ({ ...t, busy: busy.has(t.id) })) }
}

export function signIn() {}
export function signOutOwner() {}

// ---------- Orders ----------

export function setCartQty(tableId: string, itemId: string, qty: number) {
  mutate((s) => {
    const cart = { ...s.carts[tableId] }
    if (qty <= 0) delete cart[itemId]
    else cart[itemId] = Math.min(qty, 50)
    return { ...s, carts: { ...s.carts, [tableId]: cart } }
  })
}

export function placeOrder(tableId: string, typedPhone?: string): Order {
  const phone = cleanPhone(typedPhone)
  let placed!: Order
  mutate((s) => {
    const table = s.tables.find((t) => t.id === tableId)
    if (!table) throw new StoreError('This table is no longer available. Please ask the staff.')
    const items = Object.entries(s.carts[tableId] ?? {}).map(([itemId, qty]) => {
      const item = s.menu.find((m) => m.id === itemId)
      if (!item?.available) {
        throw new StoreError(`${item?.name ?? 'An item'} just sold out. Remove it to continue.`)
      }
      return { itemId, name: item.name, price: item.price, qty }
    })
    if (!items.length) throw new StoreError('Your cart is empty.')
    placed = {
      id: newId(),
      number: Math.max(0, ...s.orders.map((o) => o.number)) + 1,
      tableId,
      tableNumber: table.number,
      items,
      total: cartTotal(items),
      status: 'placed',
      paid: false,
      createdAt: Date.now(),
      ...(phone && { phone }),
    }
    return { ...s, orders: [...s.orders, placed], carts: { ...s.carts, [tableId]: {} } }
  })
  return placed
}

function updateOrder(id: string, change: (o: Order) => Order) {
  mutate((s) => {
    if (!s.orders.some((o) => o.id === id)) throw new StoreError('That order no longer exists.')
    return { ...s, orders: s.orders.map((o) => (o.id === id ? change(o) : o)) }
  })
}

export function advanceOrder(id: string, from: OrderStatus) {
  updateOrder(id, (o) => ({ ...o, status: advanced(o, from) }))
}

export function cancelOrder(id: string) {
  updateOrder(id, (o) => {
    checkCancel(o)
    return { ...o, status: 'cancelled', cancelledAt: Date.now() }
  })
}

/** One browser holds everything here, so every order is its own. */
export const orderedHere = () => true

export function cancelMyOrder(id: string) {
  updateOrder(id, (o) => {
    checkGuestCancel(o)
    return { ...o, status: 'cancelled', cancelledAt: Date.now(), cancelledBy: 'guest' }
  })
}

export function markPaid(id: string) {
  updateOrder(id, (o) => {
    checkPay(o)
    return { ...o, paid: true }
  })
}

// ---------- Tables ----------

export function addTable(number: number) {
  mutate((s) => {
    checkTableNumber(s, number)
    const tables = [...s.tables, { id: newId(), number, createdAt: Date.now() }]
    return { ...s, tables: tables.sort((a, b) => a.number - b.number) }
  })
}

export function removeTable(id: string) {
  mutate((s) => {
    if (s.orders.some((o) => o.tableId === id && !isClosed(o))) {
      throw new StoreError(TABLE_BUSY)
    }
    const carts = { ...s.carts }
    delete carts[id]
    return { ...s, carts, tables: s.tables.filter((t) => t.id !== id) }
  })
}

// ---------- Menu ----------

export function saveMenuItem(input: MenuItemInput) {
  const item = checkItem(input)
  mutate((s) => {
    if (!input.id) return { ...s, menu: [...s.menu, { ...item, id: newId() }] }
    if (!s.menu.some((m) => m.id === input.id)) throw new StoreError('That item was deleted in another tab.')
    return { ...s, menu: s.menu.map((m) => (m.id === input.id ? { ...item, id: m.id } : m)) }
  })
}

export function setAvailable(id: string, available: boolean) {
  mutate((s) => ({ ...s, menu: s.menu.map((m) => (m.id === id ? { ...m, available } : m)) }))
}

export function deleteMenuItem(id: string) {
  mutate((s) => ({
    ...s,
    menu: s.menu.filter((m) => m.id !== id),
    favourites: s.favourites.filter((f) => f !== id),
    carts: Object.fromEntries(
      Object.entries(s.carts).map(([t, cart]) => [
        t,
        Object.fromEntries(Object.entries(cart).filter(([itemId]) => itemId !== id)),
      ]),
    ),
  }))
}

export function toggleFavourite(id: string) {
  mutate((s) => ({
    ...s,
    favourites: s.favourites.includes(id) ? s.favourites.filter((f) => f !== id) : [...s.favourites, id],
  }))
}
