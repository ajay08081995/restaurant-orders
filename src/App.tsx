import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { RESTAURANT_NAME } from './brand'
import { CreditsPage } from './CreditsPage'
import { MenuPage } from './customer/MenuPage'
import { OrderStatusPage } from './customer/OrderStatusPage'
import { TableLayout } from './customer/TableLayout'
import { DashboardPage } from './owner/DashboardPage'
import { MenuAdminPage } from './owner/MenuAdminPage'
import { OrdersPage } from './owner/OrdersPage'
import { OwnerLayout } from './owner/OwnerLayout'
import { TablesPage } from './owner/TablesPage'
import { photoFile } from './photos'
import { cloud, useStore } from './store/store'

function StartPage() {
  const { tables } = useStore()
  const photo = photoFile('hero')
  if (cloud) {
    return (
      <main className="start">
        {photo && <img className="start-photo" src={photo} alt="Chicken biryani with saffron rice and herbs" />}
        <h1>{RESTAURANT_NAME}</h1>
        <p>Scan the code on your table to see the menu, order your food and follow it from the kitchen.</p>
        <Link className="btn" to="/owner">Owner sign in</Link>
      </main>
    )
  }
  return (
    <main className="start">
      {photo && <img className="start-photo" src={photo} alt="Chicken biryani with saffron rice and herbs" />}
      <h1>{RESTAURANT_NAME}</h1>
      <p>Open the owner area in one tab and a table in another to see orders move between them.</p>
      <Link className="btn primary" to="/owner">Open owner area</Link>
      <h2>Open a table as a customer</h2>
      <div className="start-tables">
        {tables.map((t) => (
          <Link key={t.id} to={`/table/${t.id}`} target="_blank">Table {t.number}</Link>
        ))}
      </div>
      {!tables.length && <p>No tables yet. Add one in the owner area.</p>}
    </main>
  )
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<StartPage />} />
      <Route path="/table/:tableId" element={<TableLayout />}>
        <Route index element={<MenuPage />} />
        <Route path="orders" element={<OrderStatusPage />} />
      </Route>
      <Route path="/owner" element={<OwnerLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="tables" element={<TablesPage />} />
        <Route path="menu" element={<MenuAdminPage />} />
      </Route>
      <Route path="/credits" element={<CreditsPage />} />
      <Route path="*" element={<main className="start"><h1>Page not found</h1><Link className="btn primary" to="/">Go to start</Link></main>} />
    </Routes>
  )
}
