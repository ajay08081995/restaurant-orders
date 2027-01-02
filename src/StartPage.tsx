import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { RESTAURANT_NAME } from './brand'
import { HeroStage } from './home/HeroStage'
import { leanCards } from './ui/leanCards'
import { photoFile, photoOf } from './photos'
import { publicUrl } from './store/config'
import { cloud, useMenu, useStore } from './store/store'
import type { MenuItem } from './store/types'
import { ArrowIcon, LeafIcon, PlateIcon, ScanIcon, WalletIcon } from './ui/icons'
import { ShareWebsite } from './ui/ShareSheet'
import { money, VegMark } from './ui/shared'

const [first, ...rest] = RESTAURANT_NAME.split(' ')
export const Wordmark = () => (
  <span className="wordmark" role="img" aria-label={RESTAURANT_NAME}>
    <span aria-hidden="true">{first}</span>
    {rest.length > 0 && <small aria-hidden="true">{rest.join(' ')}</small>}
  </span>
)

/** One dish from each category first, so four cards show the range of the menu. */
function favourites(menu: MenuItem[]) {
  const ready = menu.filter((m) => m.available && photoOf(m))
  const leads = ready.filter((m, i) => ready.findIndex((n) => n.category === m.category) === i)
  return [...leads, ...ready.filter((m) => !leads.includes(m))].slice(0, 4)
}

const DishCard = ({ dish }: { dish: MenuItem }) => (
  <li className="fav">
    {photoOf(dish) ? <img src={photoOf(dish)} alt="" loading="lazy" /> : <span className="fav-emoji" aria-hidden="true">{dish.image}</span>}
    <div className="fav-text">
      <span className="fav-kind">{dish.category}</span>
      <h3>{dish.name}</h3>
      <p>{dish.description}</p>
      <span className="fav-foot"><b>{money(dish.price)}</b><VegMark veg={dish.isVeg} /></span>
    </div>
  </li>
)

const Feature = ({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) => (
  <li>{icon}<div><h3>{title}</h3><p>{children}</p></div></li>
)

export function StartPage() {
  const { tables } = useStore()
  const menu = useMenu()
  const [all, setAll] = useState(false)
  const [sharing, setSharing] = useState(false)
  const available = menu.filter((m) => m.available)
  const shown = all ? available : favourites(menu)

  return (
    <div className="home">
      <header className="home-head">
        <Wordmark />
        <nav aria-label="Page">
          {shown.length > 0 && <a href="#menu">Menu</a>}
          <a href="#about">About</a>
          <a href="#order">How to order</a>
          <Link to="/contact">Contact us</Link>
        </nav>
        <Link className="btn round" to="/owner">{cloud ? 'Owner sign in' : 'Open owner area'}</Link>
      </header>

      <main>
        <section className="home-hero">
          <HeroStage />
          <div className="home-hero-text">
            <h1>Good food.<br />Good company.<br /><em>No rush.</em></h1>
            <p>Sit down, scan the code on your table and order when you are ready. We will bring it to you.</p>
            <div className="home-actions">
              {shown.length > 0 && <a className="btn primary round" href="#menu">See our menu <ArrowIcon /></a>}
              <a className="btn round clear" href="#order">How to order</a>
              <button type="button" className="btn round clear" onClick={() => setSharing(true)}>Share website</button>
            </div>
            {!cloud && (
              <div className="start-tables">
                {tables.map((t) => <Link key={t.id} to={`/table/${t.id}`} target="_blank">Table {t.number}</Link>)}
              </div>
            )}
          </div>
        </section>

        {shown.length > 0 && (
          <section className="home-menu" id="menu">
            <div className="home-menu-head">
              <h2>{all ? 'Our full menu' : 'House favourites'}</h2>
              <p>Coffee, tea, snacks and something sweet.</p>
              {available.length > shown.length || all ? (
                <button type="button" className="btn round clear" aria-expanded={all} onClick={() => setAll(!all)}>
                  {all ? 'Show fewer' : `View all ${available.length} dishes`}
                </button>
              ) : null}
            </div>
            <ul className="favs" onPointerMove={leanCards} onPointerLeave={leanCards}>{shown.map((m) => <DishCard key={m.id} dish={m} />)}</ul>
          </section>
        )}

        <section className="home-story" id="about">
          <div className="home-story-text">
            <h2>A table that<br />looks after you.</h2>
            <p>The menu opens on your own phone. Add a dish, add another later, and watch your order move from the kitchen to your table. When you are done, pay at the counter.</p>
          </div>
          <img src={photoFile('latte')} alt="A cup of coffee with a leaf pattern beside a small plant" loading="lazy" />
          <p className="home-story-side">Come as you are.<br />Stay as long as you like.</p>
        </section>

        <ul className="home-features" id="order">
          <Feature icon={<ScanIcon />} title="Scan">Point your camera at the code on your table.</Feature>
          <Feature icon={<PlateIcon />} title="Order">Choose your dishes and place the order.</Feature>
          <Feature icon={<LeafIcon />} title="Veg made clear">Every dish is marked veg or non-veg.</Feature>
          <Feature icon={<WalletIcon />} title="Pay at the counter">Settle up after your meal.</Feature>
        </ul>
      </main>

      <footer className="home-foot">
        <Wordmark />
        <p>Have an allergy? Tell our staff before you order.</p>
        <nav aria-label="More"><Link to="/contact">Contact us</Link><Link to="/credits">Photo credits</Link></nav>
      </footer>
      {sharing && <ShareWebsite url={publicUrl} onClose={() => setSharing(false)} />}
    </div>
  )
}
