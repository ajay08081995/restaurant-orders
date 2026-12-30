import { useEffect } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { RESTAURANT_NAME } from '../brand'
import { cloud, signOutOwner, useOwnerAccess, useStore } from '../store/store'
import { HomeIcon, MenuIcon, OrdersIcon, SignOutIcon, TablesIcon } from '../ui/icons'
import { SkeletonHandoff } from '../ui/SkeletonHandoff'
import { OfflineBar } from '../ui/shared'
import { useOrderSound } from './orderSound'
import { SignIn } from './SignIn'

export function OwnerLayout() {
  const { status, offline, message } = useOwnerAccess()
  const { orders } = useStore()
  const silent = useOrderSound(orders, status === 'ready')
  const waiting = orders.filter((o) => o.status === 'placed').length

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
      <header className="owner-side">
        <Link to="/" className="brand">{RESTAURANT_NAME}</Link>
        <nav aria-label="Owner">
          <NavLink to="dashboard"><HomeIcon /><span>Dashboard</span></NavLink>
          <NavLink to="orders"><OrdersIcon /><span>Orders</span>{waiting > 0 && <span className="tab-count">{waiting}</span>}</NavLink>
          <NavLink to="tables"><TablesIcon /><span>Tables</span></NavLink>
          <NavLink to="menu"><MenuIcon /><span>Menu</span></NavLink>
        </nav>
        {cloud && <button type="button" className="sign-out" onClick={() => signOutOwner()}><SignOutIcon /> Sign out</button>}
      </header>
      <div className="owner-body">
        {offline && <OfflineBar />}
        {silent && <p className="sound-off" role="status">Tap anywhere on this page to turn on the new-order sound.</p>}
        <main className="owner-main">
          {status === 'ready' && <Outlet />}
          {status === 'loading' && (
            <div className="menu-grid" role="status" aria-label="Loading">
              {[0, 1, 2, 3, 4, 5].map((i) => <SkeletonHandoff key={i} ready={false}><div className="dish-space" /></SkeletonHandoff>)}
            </div>
          )}
          {status === 'error' && (
            <div className="empty" role="alert">
              <p>{message}</p>
              <p>If this keeps happening, check that this is the owner's account and that the database rules are published.</p>
              <button type="button" className="btn primary" onClick={() => location.reload()}>Try again</button>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
