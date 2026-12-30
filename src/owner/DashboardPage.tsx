import { Link, useNavigate } from 'react-router-dom'
import { isClosed, STATUS_LABEL, useStore } from '../store/store'
import { MagneticButton } from '../ui/MagneticButton'
import { TiltCard, TiltRow } from '../ui/TiltCard'
import { ago, money, Picture, useAction, useNow } from '../ui/shared'
import { HourChart } from './HourChart'
import { OrderActions } from './OrderActions'
import { todayStats } from './stats'

export function DashboardPage() {
  const state = useStore()
  const now = useNow()
  const navigate = useNavigate()
  const { run, notice } = useAction()
  const s = todayStats(state, now)
  const open = state.orders.filter((o) => !isClosed(o))
  const waiting = open.filter((o) => o.status === 'placed').length

  return (
    <>
      <section className="hero">
        <div>
          <p>{new Date(now).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1>Today's sales</h1>
          <p className="hero-number">{money(s.sales)}</p>
          <p>{money(s.paid)} paid, {money(s.due)} still to collect</p>
        </div>
        <MagneticButton className="light" onClick={() => navigate('/owner/orders')}>
          {waiting ? `Accept ${waiting} new ${waiting === 1 ? 'order' : 'orders'}` : 'View orders'}
        </MagneticButton>
      </section>
      {notice}
      <dl className="stats">
        <div><dt>Orders today</dt><dd>{s.count}</dd></div>
        <div><dt>Average order</dt><dd>{money(s.average)}</dd></div>
        <div><dt>Tables in use</dt><dd>{s.tablesBusy} <small>of {state.tables.length}</small></dd></div>
        <div><dt>Cancelled today</dt><dd>{s.cancelled}</dd></div>
      </dl>
      <div className="dash-grid">
        <HourChart hours={s.hours} />
        <section className="panel">
          <div className="panel-head">
            <h2>Open orders</h2>
            <Link className="link" to="/owner/orders">See all</Link>
          </div>
          <ul className="live">
            {open.slice(0, 5).map((o) => (
              <li key={o.id}>
                <div>
                  <strong>Table {o.tableNumber}</strong>
                  <span className="muted">Order {o.number}, {ago(o.createdAt, now).toLowerCase()}</span>
                </div>
                <span className={`badge ${o.status}`}>{STATUS_LABEL[o.status]}</span>
                <span className="price">{money(o.total)}</span>
                <OrderActions order={o} run={run} />
              </li>
            ))}
          </ul>
          {!open.length && <p className="empty">No open orders. New ones appear here by themselves.</p>}
        </section>
      </div>
      {s.top.length > 0 && (
        <section className="best">
          <h2>Best sellers today</h2>
          <TiltRow label="Best sellers today">
            {s.top.map((d) => {
              const item = state.menu.find((m) => m.id === d.id)
              return (
                <TiltCard key={d.id}>
                  <Picture item={item ?? { name: d.name, image: '🍽️' }} />
                  <div className="tilt-body">
                    <h3>{d.name}</h3>
                    <span className="muted">{d.qty} sold</span>
                  </div>
                </TiltCard>
              )
            })}
          </TiltRow>
        </section>
      )}
    </>
  )
}
