import { cartTotal } from '../store/logic'
import type { Order, State } from '../store/types'

export const startOfDay = (now: number) => new Date(now).setHours(0, 0, 0, 0)

export type Hour = { hour: number; sales: number; orders: number }

const sum = (orders: Order[]) => cartTotal(orders.map((o) => ({ price: o.total, qty: 1 })))

/** Everything the dashboard shows about today. Cancelled orders never count as sales. */
export function todayStats({ orders, tables }: Pick<State, 'orders' | 'tables'>, now: number) {
  const start = startOfDay(now)
  const today = orders.filter((o) => o.createdAt >= start && o.createdAt < start + 86_400_000)
  const sold = today.filter((o) => o.status !== 'cancelled')
  const paid = sold.filter((o) => o.paid)
  const sales = sum(sold)

  const dishes = new Map<string, { id: string; name: string; qty: number }>()
  for (const o of sold) {
    for (const l of o.items) {
      const d = dishes.get(l.itemId) ?? { id: l.itemId, name: l.name, qty: 0 }
      dishes.set(l.itemId, { ...d, qty: d.qty + l.qty })
    }
  }

  const hourOf = (o: Order) => new Date(o.createdAt).getHours()
  const last = new Date(now).getHours()
  // At least six hours, so a quiet morning still reads as a day.
  const first = Math.max(0, Math.min(last - 5, ...sold.map(hourOf)))
  const hours: Hour[] = Array.from({ length: Math.max(6, last - first + 1) }, (_, i) => {
    const at = sold.filter((o) => hourOf(o) === first + i)
    return { hour: first + i, sales: sum(at), orders: at.length }
  })

  const busy = new Set(orders.filter((o) => o.status !== 'cancelled' && !(o.status === 'served' && o.paid)).map((o) => o.tableId))
  return {
    sales,
    paid: sum(paid),
    due: sum(sold.filter((o) => !o.paid)),
    count: sold.length,
    cancelled: today.length - sold.length,
    average: sold.length ? Math.round(sales / sold.length) : 0,
    tablesBusy: tables.filter((t) => busy.has(t.id)).length,
    top: [...dishes.values()].sort((a, b) => b.qty - a.qty).slice(0, 8),
    hours,
  }
}
