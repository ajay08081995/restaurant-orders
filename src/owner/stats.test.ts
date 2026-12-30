import { expect, test } from 'vitest'
import type { Order } from '../store/types'
import { todayStats } from './stats'

const now = new Date(2026, 5, 10, 14, 30).getTime()
const at = (hour: number, day = 10) => new Date(2026, 5, day, hour, 15).getTime()
const order = (o: Partial<Order>): Order => ({
  id: Math.random().toString(), number: 1, tableId: 't1', tableNumber: 1, items: [{ itemId: 'a', name: 'Dal', price: 100, qty: 1 }],
  total: 100, status: 'served', paid: true, createdAt: at(12), ...o,
})
const tables = [{ id: 't1', number: 1, createdAt: 0 }, { id: 't2', number: 2, createdAt: 0 }]

test('sales count today only, split into paid and still to collect, without cancelled orders', () => {
  const s = todayStats({ tables, orders: [
    order({}),
    order({ total: 250, paid: false, status: 'preparing', createdAt: at(13), tableId: 't2' }),
    order({ total: 999, paid: false, status: 'cancelled' }),
    order({ total: 500, createdAt: at(20, 9) }),
  ] }, now)
  expect(s).toMatchObject({ sales: 350, paid: 100, due: 250, count: 2, cancelled: 1, average: 175, tablesBusy: 1 })
  expect(s.hours.reduce((n, h) => n + h.sales, 0)).toBe(350)
  expect(s.hours.find((h) => h.hour === 13)).toMatchObject({ sales: 250, orders: 1 })
  expect(s.hours.at(-1)!.hour).toBe(14)
})

test('top dishes add up quantities; an empty day has no NaN', () => {
  const two = order({ items: [{ itemId: 'b', name: 'Naan', price: 50, qty: 4 }, { itemId: 'a', name: 'Dal', price: 100, qty: 1 }] })
  expect(todayStats({ tables, orders: [order({}), two] }, now).top.map((d) => [d.name, d.qty])).toEqual([['Naan', 4], ['Dal', 2]])
  expect(todayStats({ tables, orders: [] }, at(1))).toMatchObject({ sales: 0, average: 0, count: 0, top: [] })
  expect(todayStats({ tables, orders: [] }, at(1)).hours.map((h) => h.hour)).toEqual([0, 1, 2, 3, 4, 5])
})
