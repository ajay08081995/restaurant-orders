import { useState } from 'react'
import { TabPills } from '../ui/TabPills'
import { money } from '../ui/shared'
import type { Hour } from './stats'

const clock = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`
const orders = (n: number) => `${n} ${n === 1 ? 'order' : 'orders'}`

/** One measure at a time, so there is only ever one scale. */
export function HourChart({ hours }: { hours: Hour[] }) {
  const [metric, setMetric] = useState<'sales' | 'orders'>('sales')
  const [active, setActive] = useState<number | null>(null)
  const show = (h: Hour) => (metric === 'sales' ? money(h.sales) : String(h.orders))
  const max = Math.max(...hours.map((h) => h[metric]))
  const peak = hours.findIndex((h) => h[metric] === max)
  const every = Math.ceil(hours.length / 6)
  const label = active ?? (max ? peak : null)

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Today by hour</h2>
        <TabPills
          label="Chart shows"
          value={metric}
          onChange={(id) => setMetric(id as typeof metric)}
          tabs={[{ id: 'sales', label: 'Sales' }, { id: 'orders', label: 'Orders' }]}
        />
      </div>
      {max === 0 ? <p className="empty">Today's first order will start this chart.</p> : (
        <>
          <div className="bars" aria-hidden="true" onPointerLeave={() => setActive(null)}>
            {hours.map((h, i) => (
              <div key={h.hour} className={`bar-slot ${i === label ? 'on' : ''}`} onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)}>
                <div className="bar-area">
                  <div className="bar" style={{ height: `${(h[metric] / max) * 100}%` }}>
                    {i === label && <span className={`bar-value ${i < 2 ? 'left' : i > hours.length - 3 ? 'right' : ''}`}>{show(h)}</span>}
                  </div>
                </div>
                <span className="bar-hour">{i % every === 0 ? clock(h.hour) : ''}</span>
              </div>
            ))}
          </div>
          <details className="chart-table">
            <summary>Show as a table</summary>
            <table>
              <thead><tr><th scope="col">Hour</th><th scope="col">Orders</th><th scope="col">Sales</th></tr></thead>
              <tbody>
                {hours.map((h) => <tr key={h.hour}><th scope="row">{clock(h.hour)}</th><td>{orders(h.orders)}</td><td>{money(h.sales)}</td></tr>)}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  )
}
