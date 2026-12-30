import { QRCodeCanvas } from 'qrcode.react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { publicUrl } from './store/config'
import { useFreeTables } from './store/store'
import { ShareFreeTables } from './ui/ShareSheet'
import { Wordmark } from './StartPage'

/** Public page behind the link the owner shares: which tables are free, and their codes. */
export function FreeTablesPage() {
  const { status, tables } = useFreeTables()
  const [sharing, setSharing] = useState(false)
  const free = tables.filter((t) => !t.busy)
  const busy = tables.filter((t) => t.busy)

  return (
    <div className="home">
      <header className="home-head">
        <Link to="/" className="home-link"><Wordmark /></Link>
        <button type="button" className="btn round" onClick={() => setSharing(true)}>Share</button>
      </header>
      <main className="free">
        <h1>Free tables</h1>
        <p className="contact-lead">Sit at a free table, then scan its code or open its menu to order.</p>
        {status === 'loading' && <p role="status">Checking the tables…</p>}
        {status === 'error' && <p className="notice error" role="alert">The tables did not load. Check the internet and refresh, or ask our staff.</p>}
        {status === 'ready' && !free.length && <p className="empty">No table is free right now. Please ask our staff.</p>}
        <ul className="tables">
          {free.map((t) => (
            <li key={t.id} className="table-card">
              <h2>Table {t.number}</h2>
              <QRCodeCanvas value={`${publicUrl}/table/${t.id}`} size={512} marginSize={2} role="img" aria-label={`QR code for table ${t.number}`} />
              <Link className="btn primary" to={`/table/${t.id}`}>Open menu</Link>
            </li>
          ))}
        </ul>
        {busy.length > 0 && <p className="contact-note">In use now: {busy.map((t) => `Table ${t.number}`).join(', ')}</p>}
      </main>
      {sharing && <ShareFreeTables onClose={() => setSharing(false)} />}
    </div>
  )
}
