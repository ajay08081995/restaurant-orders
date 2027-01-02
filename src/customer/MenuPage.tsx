import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { RESTAURANT_NAME } from '../brand'
import { cartTotal, cloud, setCartQty, toggleFavourite, useStore, visibleToCustomer } from '../store/store'
import type { MenuItem, State } from '../store/types'
import { flyToOrder } from '../ui/flyToOrder'
import { leanCards } from '../ui/leanCards'
import { LiquidHeart } from '../ui/LiquidHeart'
import { MagneticButton } from '../ui/MagneticButton'
import { SearchExpand } from '../ui/SearchExpand'
import { SkeletonHandoff } from '../ui/SkeletonHandoff'
import { SquashToggle } from '../ui/SquashToggle'
import { TabPills } from '../ui/TabPills'
import { TiltCard, TiltRow } from '../ui/TiltCard'
import { money, Picture, useAction, VegMark } from '../ui/shared'
import { CartSheet } from './CartSheet'
import { Stepper } from './Stepper'
import { UnknownTable } from './UnknownTable'

/** Most ordered first; before any orders exist this is simply the menu's order. */
function popular({ menu, orders }: State) {
  const sold = new Map<string, number>()
  for (const o of orders) {
    if (o.status === 'cancelled') continue
    for (const l of o.items) sold.set(l.itemId, (sold.get(l.itemId) ?? 0) + l.qty)
  }
  return menu
    .filter((m) => m.available)
    .sort((a, b) => (sold.get(b.id) ?? 0) - (sold.get(a.id) ?? 0))
    .slice(0, 8)
}

export function MenuPage() {
  const { tableId = '' } = useParams()
  const state = useStore()
  const navigate = useNavigate()
  const quick = useReducedMotion()
  const { run, notice } = useAction()
  const [ready, setReady] = useState(false)
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('all')
  const [vegOnly, setVegOnly] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  // Browser-saved data is instant, so a short pause makes the handoff visible.
  // With Firebase, TableLayout has already shown skeletons during the real wait.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), quick || cloud ? 0 : 650)
    return () => clearTimeout(t)
  }, [quick])

  const table = state.tables.find((t) => t.id === tableId)
  if (!table) return <UnknownTable />

  const cart = state.carts[tableId] ?? {}
  const lines = state.menu.filter((m) => cart[m.id]).map((m) => ({ ...m, qty: cart[m.id] }))
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const openOrders = state.orders.filter((o) => o.tableId === tableId && visibleToCustomer(o)).length

  // One sold-out dish stays visible, but a section with nothing to order is left out.
  const categories = [...new Set(state.menu.filter((m) => m.available).map((m) => m.category))]
  const activeTab = tab === 'all' || tab === 'saved' || categories.includes(tab.slice(4)) ? tab : 'all'
  const q = query.trim().toLowerCase()
  const shown = state.menu.filter(
    (m) =>
      categories.includes(m.category) &&
      (!vegOnly || m.isVeg) &&
      (!q || `${m.name} ${m.description} ${m.category}`.toLowerCase().includes(q)) &&
      (activeTab === 'all' || (activeTab === 'saved' ? state.favourites.includes(m.id) : `cat:${m.category}` === activeTab)),
  )
  const browsing = activeTab === 'all' && !q && !vegOnly
  // A guest's phone only receives its own table's orders, so it cannot rank dishes.
  const hasOrders = !cloud && state.orders.length > 0

  const setQty = (id: string, qty: number) => run(() => setCartQty(tableId, id, qty))
  const like = (id: string) => run(() => toggleFavourite(id))

  const control = (m: MenuItem) =>
    m.available ? <Stepper name={m.name} qty={cart[m.id] ?? 0} onChange={(n) => setQty(m.id, n)} /> : <span className="sold-out">Sold out</span>

  return (
    <div className="customer">
      <header className="guest-head">
        <div>
          <p>{RESTAURANT_NAME}</p>
          <h1>Table {table.number}</h1>
        </div>
        <Link className="btn" to="orders">
          Your orders{openOrders > 0 && <span className="tab-count">{openOrders}</span>}
        </Link>
      </header>

      <div className="filters">
        <div className="filters-top">
          <SearchExpand value={query} onChange={setQuery} label="Search menu" />
          <SquashToggle checked={vegOnly} onChange={setVegOnly} label="Veg only" />
        </div>
        <TabPills
          label="Menu categories"
          value={activeTab}
          onChange={setTab}
          tabs={[
            { id: 'all', label: 'All' },
            { id: 'saved', label: 'Saved', count: state.favourites.length },
            ...categories.map((c) => ({ id: `cat:${c}`, label: c })),
          ]}
        />
      </div>

      <main className="menu-main" onClick={flyToOrder}>
        {notice}
        {browsing && state.menu.some((m) => m.available) && (
          <section>
            <h2>{hasOrders ? 'Ordered most' : 'Start here'}</h2>
            <TiltRow label={hasOrders ? 'Popular items' : 'Suggested items'}>
              {popular(state).map((m) => (
                <TiltCard key={m.id}>
                  <Picture item={m} />
                  <div className="tilt-body">
                    <h3><VegMark veg={m.isVeg} /> {m.name}</h3>
                    <div className="buy">
                      <span className="price">{money(m.price)}</span>
                      {control(m)}
                    </div>
                  </div>
                </TiltCard>
              ))}
            </TiltRow>
          </section>
        )}
        <section aria-busy={!ready}>
          <h2>{browsing ? 'Full menu' : `${shown.length} ${shown.length === 1 ? 'item' : 'items'}`}</h2>
          <div className="menu-grid" onPointerMove={leanCards} onPointerLeave={leanCards}>
            {shown.map((m, i) => (
              <SkeletonHandoff key={m.id} ready={ready} index={i}>
                <article className={`dish ${m.available ? '' : 'unavailable'}`}>
                  <Picture item={m} />
                  <div className="dish-text">
                    <h3><VegMark veg={m.isVeg} /> {m.name}</h3>
                    <p>{m.description}</p>
                    <div className="buy">
                      <span className="price">{money(m.price)}</span>
                      {control(m)}
                    </div>
                  </div>
                  <LiquidHeart name={m.name} liked={state.favourites.includes(m.id)} onToggle={() => like(m.id)} />
                </article>
              </SkeletonHandoff>
            ))}
          </div>
          {!shown.length && (
            <p className="empty">
              {activeTab === 'saved' && !q ? 'Nothing saved yet. Tap the heart on a dish to keep it here.' : 'No dishes match. Try a shorter word, or choose All.'}
            </p>
          )}
        </section>
        <footer className="menu-foot">
          <p>Have an allergy? Tell our staff before you order.</p>
          <p>Pay at the counter after your meal.</p>
          <Link className="link" to="/credits">Photo credits</Link>
        </footer>
      </main>

      <AnimatePresence>
        {count > 0 && (
          <motion.div className="cart-bar" initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }}>
            <MagneticButton className="wide" onClick={() => setCartOpen(true)}>
              <span>View order · {count} {count === 1 ? 'item' : 'items'}</span>
              <span>{money(cartTotal(lines))}</span>
            </MagneticButton>
          </motion.div>
        )}
      </AnimatePresence>

      {cartOpen && (
        <CartSheet tableId={tableId} lines={lines} onQty={setQty} onClose={() => setCartOpen(false)} onPlaced={() => navigate('orders')} />
      )}
    </div>
  )
}
