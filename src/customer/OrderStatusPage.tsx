import { motion } from 'motion/react'
import { Link, useParams } from 'react-router-dom'
import { FLOW, STATUS_LABEL, useStore, visibleToCustomer } from '../store/store'
import type { OrderStatus } from '../store/types'
import { BackIcon } from '../ui/icons'
import { ago, money, useNow } from '../ui/shared'
import { UnknownTable } from './UnknownTable'

const MESSAGE: Record<OrderStatus, string> = {
  placed: 'Waiting for the restaurant to accept',
  accepted: 'Accepted. The kitchen will start soon',
  preparing: 'Your food is being cooked',
  ready: 'Ready. It is on its way to your table',
  served: 'Served. Please pay at the counter',
  cancelled: 'Cancelled by the restaurant. Please ask the staff',
}

export function OrderStatusPage() {
  const { tableId = '' } = useParams()
  const { tables, orders } = useStore()
  const now = useNow()
  const table = tables.find((t) => t.id === tableId)
  if (!table) return <UnknownTable />
  const mine = orders.filter((o) => o.tableId === tableId && visibleToCustomer(o, now)).reverse()

  return (
    <div className="customer">
      <header className="guest-head">
        <div>
          <p>Table {table.number}</p>
          <h1>Your orders</h1>
        </div>
        <Link className="btn on-dark" to={`/table/${tableId}`}><BackIcon /> Menu</Link>
      </header>
      <main className="status-main">
        {mine.map((o) => {
          const step = FLOW.indexOf(o.status)
          return (
            <article key={o.id} className="status-card">
              <div className="row">
                <h2>Order {o.number}</h2>
                <span className="muted">{ago(o.createdAt, now)}</span>
              </div>
              <p className={`status-line ${o.status}`} role="status">
                {o.status === 'served' && o.paid ? 'Served and paid' : MESSAGE[o.status]}
              </p>
              {o.status !== 'cancelled' && (
                <ol className="steps">
                  {FLOW.map((s, i) => (
                    <li key={s} className={i <= step ? 'reached' : ''} aria-current={i === step ? 'step' : undefined}>
                      <span className="step-bar">
                        <motion.i initial={false} animate={{ scaleX: i <= step ? 1 : 0 }} transition={{ duration: 0.5 }} />
                      </span>
                      {STATUS_LABEL[s]}
                    </li>
                  ))}
                </ol>
              )}
              <ul className="order-lines">
                {o.items.map((l) => (
                  <li key={l.itemId}><span>{l.qty} × {l.name}</span><span>{money(l.price * l.qty)}</span></li>
                ))}
              </ul>
              <div className="total"><span>Total{o.paid && ' (paid)'}</span><strong>{money(o.total)}</strong></div>
            </article>
          )
        })}
        {!mine.length && (
          <div className="empty">
            <p>No open orders for this table.</p>
            <Link className="btn primary" to={`/table/${tableId}`}>See the menu</Link>
          </div>
        )}
      </main>
    </div>
  )
}
