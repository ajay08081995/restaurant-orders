import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { RESTAURANT_NAME } from '../brand'
import { publicUrl } from '../store/config'
import { addTable, cloud, isClosed, nextTableNumber, removeTable, useStore } from '../store/store'
import type { Table } from '../store/types'
import { HoldButton } from '../ui/HoldButton'
import { MagneticButton } from '../ui/MagneticButton'
import { OriginMenu } from '../ui/OriginMenu'
import { ShareFreeTables, ShareSheet, ShareWebsite } from '../ui/ShareSheet'
import { useAction } from '../ui/shared'

const linkFor = (t: Table) => `${publicUrl}/table/${t.id}`
const localOnly = /^https?:\/\/(localhost|127\.|\[::1\])/.test(publicUrl)
const canvasId = (t: Table) => `qr-${t.id}`

function download(t: Table) {
  const canvas = document.getElementById(canvasId(t)) as HTMLCanvasElement
  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/png')
  a.download = `table-${t.number}-qr.png`
  a.click()
}

/** Hidden on screen; the print styles show only this. */
function PrintSheet({ tables, onDone }: { tables: Table[]; onDone: () => void }) {
  useEffect(() => {
    window.addEventListener('afterprint', onDone)
    const t = setTimeout(() => window.print(), 50)
    return () => {
      clearTimeout(t)
      window.removeEventListener('afterprint', onDone)
    }
  }, [])
  return createPortal(
    <div className="print-sheet">
      {tables.map((t) => (
        <div key={t.id} className="print-card">
          <p className="print-name">{RESTAURANT_NAME}</p>
          <h2>Table {t.number}</h2>
          <QRCodeSVG value={linkFor(t)} size={240} marginSize={2} />
          <p>Scan to see the menu and order</p>
        </div>
      ))}
    </div>,
    document.body,
  )
}

export function TablesPage() {
  const state = useStore()
  const { run, notice, busy } = useAction()
  const [typed, setTyped] = useState<string | null>(null)
  const [printing, setPrinting] = useState<Table[] | null>(null)
  const [sharing, setSharing] = useState<Table | 'website' | 'free' | null>(null)
  const number = typed ?? String(nextTableNumber(state))

  return (
    <>
      <div className="page-head">
        <h1>Tables</h1>
        <div className="page-actions">
          <button type="button" className="btn" onClick={() => setSharing('website')}>Share website</button>
          <button type="button" className="btn" onClick={() => setSharing('free')}>Share free tables</button>
          {state.tables.length > 0 && (
            <button type="button" className="btn" onClick={() => setPrinting(state.tables)}>Print all codes</button>
          )}
        </div>
      </div>
      <form
        className="add-table"
        onSubmit={async (e) => {
          e.preventDefault()
          if (busy) return
          if (await run(() => addTable(Number(number)))) setTyped(null)
        }}
      >
        <label>
          Table number
          <input type="number" inputMode="numeric" min={1} max={9999} step={1} required value={number} onChange={(e) => setTyped(e.target.value)} />
        </label>
        <MagneticButton type="submit">Add table</MagneticButton>
      </form>
      {notice}
      {!cloud && (
        <p className="notice">
          Codes open <b>{publicUrl}</b>. Orders are saved in this browser only, so test each table in another tab here. An order made on a separate phone cannot reach this screen.
        </p>
      )}
      {cloud && localOnly && (
        <p className="notice">
          Codes open <b>{publicUrl}</b>, which phones cannot reach. Print them from your live website instead.
        </p>
      )}
      <div className="tables">
        {state.tables.map((t) => {
          const open = state.orders.filter((o) => o.tableId === t.id && !isClosed(o)).length
          return (
            <article key={t.id} className="table-card">
              <div className="row">
                <h2>Table {t.number}</h2>
                <OriginMenu label={`Actions for table ${t.number}`}>
                  {(close) => (
                    <>
                      <button type="button" onClick={() => { download(t); close() }}>Download code</button>
                      <button type="button" onClick={() => { setPrinting([t]); close() }}>Print code</button>
                      {open ? <p className="menu-note">Serve and settle its open {open === 1 ? 'order' : 'orders'} before removing</p> : (
                        <HoldButton label="Hold to remove table" onConfirm={() => { run(() => removeTable(t.id)); close() }} />
                      )}
                    </>
                  )}
                </OriginMenu>
              </div>
              <QRCodeCanvas id={canvasId(t)} value={linkFor(t)} size={512} marginSize={2} role="img" aria-label={`QR code for table ${t.number}`} />
              <div className="row">
                <span className="muted">{open ? `${open} open ${open === 1 ? 'order' : 'orders'}` : 'Free'}</span>
                <a className="link" href={linkFor(t)} target="_blank" rel="noreferrer">Open menu</a>
              </div>
              <button type="button" className="btn" onClick={() => setSharing(t)}>Share QR code</button>
            </article>
          )
        })}
      </div>
      {!state.tables.length && <p className="empty">No tables yet. Add one and its code is made for you.</p>}
      {sharing === 'website' && <ShareWebsite url={publicUrl} onClose={() => setSharing(null)} />}
      {sharing === 'free' && <ShareFreeTables onClose={() => setSharing(null)} />}
      {sharing && typeof sharing === 'object' && (
        <ShareSheet
          title={`Share table ${sharing.number}`}
          heading={`Table ${sharing.number}`}
          text={`Order at table ${sharing.number}, ${RESTAURANT_NAME}:`}
          url={linkFor(sharing)}
          fileName={`table-${sharing.number}-qr.png`}
          note={`Anyone with this code can order to table ${sharing.number}, even from outside. Share it only with guests at the table or your staff.`}
          onClose={() => setSharing(null)}
        />
      )}
      {printing && <PrintSheet tables={printing} onDone={() => setPrinting(null)} />}
    </>
  )
}
