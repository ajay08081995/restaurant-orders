import type { MenuItemInput } from './logic'
import type { MenuItem, OrderStatus, State, Table } from './types'

export type Access = {
  status: 'loading' | 'ready' | 'missing' | 'signed-out' | 'error'
  /** True while shown data may be out of date because the connection dropped. */
  offline: boolean
  message?: string
}

export type FreeTables = { status: 'loading' | 'ready' | 'error'; tables: (Table & { busy: boolean })[] }

type Done = void | Promise<void>

/** What a storage backend provides. local.ts and cloud.ts both match this. */
export type Backend = {
  cloud: boolean
  getState: () => State
  subscribe: (listener: () => void) => () => void
  /** Loads one table's data while the calling component is on screen. */
  useTableAccess: (tableId: string) => Access
  /** Loads everything the owner needs while the calling component is on screen. */
  useOwnerAccess: () => Access
  /** The menu alone, for the public home page. Empty until it has loaded. */
  useMenu: () => MenuItem[]
  /** Every table and whether it has an open order, for the public page. */
  useFreeTables: () => FreeTables
  signIn: (email: string, password: string) => Done
  signOutOwner: () => Done
  setCartQty: (tableId: string, itemId: string, qty: number) => Done
  toggleFavourite: (id: string) => Done
  placeOrder: (tableId: string, phone?: string) => unknown
  /** Whether this device placed the order, so it may cancel it. */
  orderedHere: (id: string) => boolean
  /** The guest's own cancel: only before the kitchen starts. */
  cancelMyOrder: (id: string) => Done
  advanceOrder: (id: string, from: OrderStatus) => Done
  cancelOrder: (id: string) => Done
  markPaid: (id: string) => Done
  addTable: (number: number) => Done
  removeTable: (id: string) => Done
  saveMenuItem: (input: MenuItemInput) => Done
  setAvailable: (id: string, available: boolean) => Done
  deleteMenuItem: (id: string) => Done
}
