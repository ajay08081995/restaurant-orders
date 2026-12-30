import { Outlet, useParams } from 'react-router-dom'
import { RESTAURANT_NAME } from '../brand'
import { useTableAccess } from '../store/store'
import { OfflineBar } from '../ui/shared'
import { SkeletonHandoff } from '../ui/SkeletonHandoff'
import { UnknownTable } from './UnknownTable'

/** Loads one table's data and keeps it live while the guest moves between menu and orders. */
export function TableLayout() {
  const { tableId = '' } = useParams()
  const { status, offline, message } = useTableAccess(tableId)

  if (status === 'missing') return <UnknownTable />
  if (status === 'error') {
    return (
      <main className="start">
        <h1>The menu didn't load</h1>
        <p>{message}</p>
        <button type="button" className="btn primary" onClick={() => location.reload()}>Try again</button>
      </main>
    )
  }
  return (
    <>
      {offline && <OfflineBar />}
      {status === 'ready' ? <Outlet /> : (
        <div className="customer" role="status" aria-label="Loading the menu">
          <header className="guest-head"><div><p>{RESTAURANT_NAME}</p><h1>Menu</h1></div></header>
          <main className="menu-main">
            <div className="menu-grid">
              {[0, 1, 2, 3, 4, 5].map((i) => <SkeletonHandoff key={i} ready={false}><div className="dish-space" /></SkeletonHandoff>)}
            </div>
          </main>
        </div>
      )}
    </>
  )
}
