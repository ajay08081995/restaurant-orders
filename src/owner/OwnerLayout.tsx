import { useEffect } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { RESTAURANT_NAME } from '../brand'
import { cloud, signOutOwner, useOwnerAccess, useStore } from '../store/store'
import { OfflineBar } from '../ui/shared'
import { SignIn } from './SignIn'

export function OwnerLayout() {
  const { status, offline, message } = useOwnerAccess()
  const waiting = useStore().orders.filter((o) => o.status === 'placed').length

  // Lets the owner notice a new order while looking at another tab.
  useEffect(() => {
    document.title = waiting ? `(${waiting}) New orders` : `${RESTAURANT_NAME}: owner`
    return () => {
      document.title = RESTAURANT_NAME
    }
  }, [waiting])

  if (status === 'signed-out') return <SignIn />

  return (
    <div className="owner">
      <header className="owner-head">
        <Link to="/" className="brand">{RESTAURANT_NAME}</Link>
        <nav aria-label="Owner">
          <NavLink to="orders">Orders{waiting > 0 && <span className="tab-count">{waiting}</span>}</NavLink>
          <NavLink to="tables">Tables</NavLink>
          <NavLink to="menu">Menu</NavLink>
          {cloud && <button type="button" onClick={() => signOutOwner()}>Sign out</button>}
        </nav>
      </header>
      {offline && <OfflineBar />}
      <main className="owner-main">
        {status === 'ready' && <Outlet />}
        {status === 'loading' && <p className="empty" role="status">Loading…</p>}
        {status === 'error' && (
          <div className="empty" role="alert">
            <p>{message}</p>
            <p>If this keeps happening, check that this is the owner's account and that the database rules are published.</p>
            <button type="button" className="btn primary" onClick={() => location.reload()}>Try again</button>
          </div>
        )}
      </main>
    </div>
  )
}
