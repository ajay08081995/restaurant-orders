import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { StartPage } from './StartPage'
import { ContactPage } from './ContactPage'
import { CreditsPage } from './CreditsPage'
import { FreeTablesPage } from './FreeTablesPage'
import { MenuPage } from './customer/MenuPage'
import { OrderStatusPage } from './customer/OrderStatusPage'
import { TableLayout } from './customer/TableLayout'
import { DashboardPage } from './owner/DashboardPage'
import { MenuAdminPage } from './owner/MenuAdminPage'
import { OrdersPage } from './owner/OrdersPage'
import { OwnerLayout } from './owner/OwnerLayout'
import { TablesPage } from './owner/TablesPage'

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
      <Route path="/tables" element={<FreeTablesPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/credits" element={<CreditsPage />} />
      <Route path="*" element={<main className="start"><h1>Page not found</h1><Link className="btn primary" to="/">Go to start</Link></main>} />
    </Routes>
  )
}
