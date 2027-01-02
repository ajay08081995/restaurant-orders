import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { advanceOrder, canCancel, cancelOrder, isClosed, markPaid, STATUS_LABEL, useStore } from '../store/store'
import type { Order, OrderStatus } from '../store/types'
import { HoldButton } from '../ui/HoldButton'
import { TabPills } from '../ui/TabPills'
import { ago, money, useAction, useNow } from '../ui/shared'
import { OrderActions } from './OrderActions'

const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  placed: 'Accept order',
  accepted: 'Start preparing',
  preparing: 'Mark ready',
  ready: 'Mark served',
}

/** How long a guest's own cancel stays announced above the orders. */
const GUEST_CANCEL_SHOWN_MS = 10 * 60_000

const FILTERS: { id: string; label: string; match: (o: Order) => boolean }[] = [
  { id: 'open', label: 'All open', match: (o) => !isClosed(o) },
  { id: 'placed', label: 'New', match: (o) => o.status === 'placed' },
  { id: 'accepted', label: 'Accepted', match: (o) => o.status === 'accepted' },
  { id: 'preparing', label: 'Preparing', match: (o) => o.status === 'preparing' },
  { id: 'ready', label: 'Ready', match: (o) => o.status === 'ready' },
  { id: 'unpaid', label: 'To pay', match: (o) => o.status === 'served' && !o.paid },
  { id: 'closed', label: 'Closed', match: isClosed },
]

export function OrdersPage() {
  const { orders } = useStore()
  const now = useNow()
  const { run, notice, busy } = useAction()
  const [filter, setFilter] = useState('open')
  const { match } = FILTERS.find((f) => f.id === filter)!
  // Open orders: oldest first, so nobody is kept waiting. Closed: newest first.
  const shown = orders.filter(match)
  if (filter === 'closed') shown.reverse()

  const guestCancelled = orders.filter((o) => o.cancelledBy === 'guest' && now - (o.cancelledAt ?? 0) < GUEST_CANCEL_SHOWN_MS)

  return (
    <>
      <h1>Orders</h1>
      <TabPills
        label="Filter orders"
        value={filter}
        onChange={setFilter}
        tabs={FILTERS.map((f) => ({ id: f.id, label: f.label, count: f.id === 'closed' ? 0 : orders.filter(f.match).length }))}
      />
      {notice}
      <div role="status">
        {guestCancelled.map((o) => (
          <p key={o.id} className="notice guest-cancel">The customer at Table {o.tableNumber} cancelled order {o.number} · {ago(o.cancelledAt!, now)}</p>
        ))}
      </div>
      <div className="tickets">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((o) => (
            <motion.article
              key={o.id}
              layout="position"
              className={`ticket ${o.status}`}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
            >
              <div className="row">
                <h2>Table {o.tableNumber}</h2>
                {!isClosed(o) && (
                  <OrderActions order={o} run={run} />
                )}
              </div>
              <p className="ticket-meta">
                <span className={`badge ${o.status}`}>{o.cancelledBy === 'guest' ? 'Cancelled by customer' : STATUS_LABEL[o.status]}</span>
                {o.paid && <span className="badge paid">Paid</span>}
                <span className="muted">Order {o.number} · {ago(o.createdAt, now)}</span>
              </p>
              {o.phone && <p className="ticket-phone">Mobile <a className="link" href={`tel:${o.phone}`}>{o.phone.replace(/^(\+91)(\d{5})(\d{5})$/, '$1 $2 $3')}</a></p>}
              <ul className="order-lines">
                {o.items.map((l) => (
                  <li key={l.itemId}><span><b>{l.qty} ×</b> {l.name}</span><span className="muted">{money(l.price * l.qty)}</span></li>
                ))}
              </ul>
              <div className="total"><span>Total</span><strong>{money(o.total)}</strong></div>
              {NEXT_LABEL[o.status] && (
                <button type="button" className="btn primary" disabled={busy} onClick={() => run(() => advanceOrder(o.id, o.status))}>{NEXT_LABEL[o.status]}</button>
              )}
              {o.status === 'served' && !o.paid && (
                <button type="button" className="btn primary" disabled={busy} onClick={() => run(() => markPaid(o.id))}>Mark as paid</button>
              )}
              {canCancel(o) && (
                <div className="cancel-row">
                  <HoldButton label="Hold to cancel order" onConfirm={() => run(() => cancelOrder(o.id))} />
                </div>
              )}
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      {!shown.length && (
        <p className="empty">{filter === 'open' ? 'No open orders. New ones appear here by themselves.' : 'No orders here right now.'}</p>
      )}
    </>
  )
}
