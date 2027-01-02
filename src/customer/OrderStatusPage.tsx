import { motion } from 'motion/react'
import { Link, useParams } from 'react-router-dom'
import { cancelMyOrder, FLOW, guestCanCancel, orderedHere, STATUS_LABEL, useStore, visibleToCustomer } from '../store/store'
import type { OrderStatus } from '../store/types'
import { HoldButton } from '../ui/HoldButton'
import { BackIcon } from '../ui/icons'
import { ago, money, useAction, useNow } from '../ui/shared'
import { UnknownTable } from './UnknownTable'

const MESSAGE: Record<OrderStatus, string> = {
  placed: 'Sent. We will accept it shortly',
  accepted: 'Accepted. The kitchen will start soon',
  preparing: 'We are cooking your food now',
  ready: 'Ready. We are bringing it to your table',
  served: 'Enjoy your meal. Pay at the counter when you are done',
  cancelled: 'We had to cancel this order. Please speak to our staff',
}

export function OrderStatusPage() {
  const { tableId = '' } = useParams()
  const { tables, orders } = useStore()
  const now = useNow()
  const { run, notice } = useAction()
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
        <Link className="btn" to={`/table/${tableId}`}><BackIcon /> Menu</Link>
      </header>
      <main className="status-main">
        {notice}
        {mine.map((o) => {
          const step = FLOW.indexOf(o.status)
          return (
            <article key={o.id} className="status-card">
              <div className="row">
                <h2>Order {o.number}</h2>
                <span className="muted">{ago(o.createdAt, now)}</span>
              </div>
              <p className={`status-line ${o.status}`} role="status">
                {o.status === 'served' && o.paid ? 'Served and paid' : o.cancelledBy === 'guest' ? 'Cancelled, as you asked. Nothing to pay' : MESSAGE[o.status]}
              </p>
              {o.status !== 'cancelled' && (
                <ol className="steps">
                  {FLOW.map((s, i) => (
                    <li key={s} className={i <= step ? 'reached' : ''} aria-current={i === step ? 'step' : undefined}>
                      <span className="step-bar">
                        <motion.i initial={false} animate={{ scaleX: i <= step ? 1 : 0 }} />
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
              {guestCanCancel(o) && (orderedHere(o.id) ? (
                <div className="cancel-row">
                  <HoldButton label="Hold to cancel order" onConfirm={() => run(() => cancelMyOrder(o.id))} />
                  <p>You can cancel until we start preparing it.</p>
                </div>
              ) : <p className="cancel-note">To cancel, use the phone that ordered, or ask our staff.</p>)}
              {o.status === 'preparing' && <p className="cancel-note">We have started preparing this, so it can't be cancelled here. Please ask our staff.</p>}
            </article>
          )
        })}
        {!mine.length && (
          <div className="empty">
            <p>Nothing ordered yet. Choose your dishes and they will show here.</p>
            <Link className="btn primary" to={`/table/${tableId}`}>See the menu</Link>
          </div>
        )}
      </main>
    </div>
  )
}
