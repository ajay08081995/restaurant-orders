export type Table = { id: string; number: number; createdAt: number }

export type MenuItem = {
  id: string
  name: string
  description: string
  price: number
  category: string
  isVeg: boolean
  available: boolean
  /** An emoji, or an https:// link to a photo. */
  image: string
}

export type OrderStatus = 'placed' | 'accepted' | 'preparing' | 'ready' | 'served' | 'cancelled'

export type OrderLine = { itemId: string; name: string; price: number; qty: number }

export type Order = {
  id: string
  number: number
  tableId: string
  tableNumber: number
  items: OrderLine[]
  total: number
  status: OrderStatus
  paid: boolean
  createdAt: number
  /** The guest's mobile number, if they gave one. Only the owner receives it. */
  phone?: string
  cancelledAt?: number
  /** Set when the guest cancelled it, not the owner. */
  cancelledBy?: 'guest'
}

/** Item id -> quantity. */
export type Cart = Record<string, number>

export type State = {
  tables: Table[]
  menu: MenuItem[]
  orders: Order[]
  favourites: string[]
  /** Table id -> cart. */
  carts: Record<string, Cart>
}
