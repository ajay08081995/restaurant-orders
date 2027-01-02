import { beforeEach, expect, test } from 'vitest'
import * as local from './local'
import * as logic from './logic'

const store = { ...logic, ...local }
const KEY = 'restaurant.v1'
const saved = () => JSON.parse(localStorage.getItem(KEY)!)
const table = () => store.getState().tables[0]
const order = () => store.getState().orders.at(-1)!

function order2Items() {
  const [a, b] = store.getState().menu
  store.setCartQty(table().id, a.id, 2)
  store.setCartQty(table().id, b.id, 1)
  return store.placeOrder(table().id)
}

beforeEach(() => {
  localStorage.clear()
  window.dispatchEvent(new StorageEvent('storage', { key: null }))
})

test('placing an order totals the cart, copies prices and empties the cart', () => {
  const [a, b] = store.getState().menu
  const placed = order2Items()
  expect(placed.total).toBe(a.price * 2 + b.price)
  expect(store.getState().carts[table().id]).toEqual({})
  store.saveMenuItem({ ...a, name: 'Renamed', price: 999 })
  expect(order().items[0]).toMatchObject({ name: a.name, price: a.price })
})

test('empty carts and sold-out items cannot be ordered', () => {
  expect(() => store.placeOrder(table().id)).toThrow('empty')
  const item = store.getState().menu[0]
  store.setCartQty(table().id, item.id, 1)
  store.setAvailable(item.id, false)
  expect(() => store.placeOrder(table().id)).toThrow('sold out')
  expect(store.getState().orders).toHaveLength(0)
})

test('status moves one step at a time and rejects a stale step', () => {
  const { id } = order2Items()
  store.advanceOrder(id, 'placed')
  expect(() => store.advanceOrder(id, 'placed')).toThrow('already accepted')
  for (const s of ['accepted', 'preparing', 'ready'] as const) store.advanceOrder(id, s)
  expect(order().status).toBe('served')
  expect(() => store.advanceOrder(id, 'served')).toThrow()
  expect(() => store.cancelOrder(id)).toThrow()
})

test('a table is removable only when its orders are finished and paid', () => {
  const { id, tableId } = order2Items()
  expect(() => store.removeTable(tableId)).toThrow('not served and paid')
  for (const s of ['placed', 'accepted', 'preparing', 'ready'] as const) store.advanceOrder(id, s)
  expect(() => store.removeTable(tableId)).toThrow()
  store.markPaid(id)
  expect(store.visibleToCustomer(order())).toBe(false)
  store.removeTable(tableId)
  expect(store.getState().tables.some((t) => t.id === tableId)).toBe(false)
})

test('table numbers are unique and a re-added number gets a new code', () => {
  const old = table()
  expect(() => store.addTable(old.number)).toThrow('already exists')
  expect(() => store.addTable(1.5)).toThrow()
  store.removeTable(old.id)
  store.addTable(old.number)
  expect(table().number).toBe(old.number)
  expect(table().id).not.toBe(old.id)
})

test('cancelled orders are shown to the guest, then expire', () => {
  const { id } = order2Items()
  store.cancelOrder(id)
  expect(store.visibleToCustomer(order())).toBe(true)
  expect(store.visibleToCustomer(order(), Date.now() + 31 * 60_000)).toBe(false)
})

test('a change keeps what another tab saved', () => {
  store.getState()
  const other = saved()
  other.tables.push({ id: 'other-tab', number: 77, createdAt: 1 })
  localStorage.setItem(KEY, JSON.stringify(other))
  store.addTable(78)
  expect(saved().tables.map((t: { number: number }) => t.number)).toEqual([1, 2, 3, 4, 77, 78])
})

test('deleting an item removes it from carts', () => {
  const item = store.getState().menu[0]
  store.setCartQty(table().id, item.id, 1)
  store.deleteMenuItem(item.id)
  expect(store.getState().carts[table().id]).toEqual({})
})

test('damaged data is backed up, not lost', () => {
  localStorage.setItem(KEY, '{broken')
  window.dispatchEvent(new StorageEvent('storage', { key: KEY }))
  expect(localStorage.getItem(`${KEY}.damaged`)).toBe('{broken')
  expect(store.getState().tables).toHaveLength(4)
})

test('a mobile number is optional, tidied, and refused when wrong', () => {
  expect(store.cleanPhone('')).toBeUndefined()
  for (const typed of ['98765 43210', '098765-43210', '919876543210', '+91 98765 43210']) {
    expect(store.cleanPhone(typed)).toBe('+919876543210')
  }
  expect(store.cleanPhone('+44 7700 900123')).toBe('+447700900123')
  for (const typed of ['12345', '1234567890', 'abc', '+123']) expect(() => store.cleanPhone(typed)).toThrow('10-digit')

  const item = store.getState().menu[0]
  store.setCartQty(table().id, item.id, 1)
  expect(() => store.placeOrder(table().id, '123')).toThrow('10-digit')
  expect(store.getState().carts[table().id]).toEqual({ [item.id]: 1 })
  expect(store.placeOrder(table().id, '98765 43210').phone).toBe('+919876543210')
  expect(order2Items()).not.toHaveProperty('phone')
})

test('a guest can cancel until the kitchen starts, and the owner is told who did', () => {
  const first = order2Items()
  store.cancelMyOrder(first.id)
  expect(order()).toMatchObject({ status: 'cancelled', cancelledBy: 'guest' })
  expect(store.isClosed(order())).toBe(true)
  expect(() => store.cancelMyOrder(first.id)).toThrow('already cancelled')
  expect(() => store.advanceOrder(first.id, 'placed')).toThrow('already cancelled')

  const accepted = order2Items()
  store.advanceOrder(accepted.id, 'placed')
  store.cancelMyOrder(accepted.id)
  expect(order()).toMatchObject({ status: 'cancelled', cancelledBy: 'guest' })
  expect(() => store.advanceOrder(accepted.id, 'accepted')).toThrow('already cancelled')

  const second = order2Items()
  store.advanceOrder(second.id, 'placed')
  store.advanceOrder(second.id, 'accepted')
  expect(() => store.cancelMyOrder(second.id)).toThrow('already being prepared')
  store.cancelOrder(second.id)
  expect(order().status).toBe('cancelled')
  expect(order()).not.toHaveProperty('cancelledBy')
})
