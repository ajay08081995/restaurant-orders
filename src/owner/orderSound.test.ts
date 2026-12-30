import { expect, test } from 'vitest'
import type { Order, OrderStatus } from '../store/types'
import { hasNewOrder } from './orderSound'

const order = (id: string, status: OrderStatus = 'placed') => ({ id, status }) as Order

test('only an unseen, newly placed order rings', () => {
  expect(hasNewOrder(null, [order('a')])).toBe(false)
  expect(hasNewOrder(new Set(), [order('a')])).toBe(true)
  expect(hasNewOrder(new Set(['a']), [order('a')])).toBe(false)
  expect(hasNewOrder(new Set(['a']), [order('a', 'accepted'), order('old', 'served')])).toBe(false)
  expect(hasNewOrder(new Set(['a']), [order('a'), order('b')])).toBe(true)
})
