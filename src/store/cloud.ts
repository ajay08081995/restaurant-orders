// Storage backend that shares data between devices through Firebase.
//
//   restaurant/menu                 { items: { [id]: item } }   one document = one read per customer
//   restaurant/counter              { value }                   last order number
//   tables/{tableId}                { number, createdAt }
//   tables/{tableId}/orders/{id}    order
//   contacts/{orderId}              { tableId, phone, createdAt }   guest's number, owner only
//
// Orders sit under their table, so a guest needs the table's unguessable id to
// see them. firestore.rules enforces who may do what; the checks here only
// give friendly messages.
import { FirebaseError, initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import {
  collection, collectionGroup, connectFirestoreEmulator, deleteDoc, deleteField, doc, getDoc, getFirestore, limit, onSnapshot,
  orderBy, query, runTransaction, serverTimestamp, setDoc, Timestamp, updateDoc, where,
  type DocumentData, type QueryDocumentSnapshot, type QuerySnapshot,
} from 'firebase/firestore'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { SECTIONS } from '../brand'
import type { Access, FreeTables } from './backend'
import { firebaseConfig, useEmulator } from './config'
import { onDeviceChange, readDevice, writeDevice, type Device } from './device'
import {
  advanced, cartTotal, checkCancel, checkGuestCancel, checkItem, checkPay, checkTableNumber, cleanPhone, isClosed, newId, StoreError, TABLE_BUSY,
  type MenuItemInput,
} from './logic'
import { seedState } from './seed'
import type { MenuItem, Order, OrderLine, OrderStatus, State, Table } from './types'

export const cloud = true

const app = initializeApp(firebaseConfig!)
const auth = getAuth(app)
const db = getFirestore(app)
if (useEmulator) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

const menuRef = doc(db, 'restaurant', 'menu')
const counterRef = doc(db, 'restaurant', 'counter')
const contactsRef = collection(db, 'contacts')
const tableRef = (id: string) => doc(db, 'tables', id)
const ordersRef = (tableId: string) => collection(db, 'tables', tableId, 'orders')

/** Matches firestore.rules, which can check no more prices than this in one go. */
const MAX_DISHES = 15
const CLOSED_SHOWN = 50
const CONTACTS_KEPT = 200
const CANCEL_KEYS_KEPT = 20

// ---------- State ----------

type Remote = Pick<State, 'tables' | 'menu' | 'orders'>
const EMPTY: Remote = { tables: [], menu: [], orders: [] }
const LOADING: Access = { status: 'loading', offline: false }

let device: Device = readDevice()
let state: State = { ...EMPTY, ...device }
let access: Access = LOADING
const listeners = new Set<() => void>()

export const getState = () => state
const getAccess = () => access

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const emit = () => listeners.forEach((l) => l())

function setRemote(change: Partial<Remote>, nextAccess: Access = access) {
  state = { ...state, ...change }
  access = nextAccess
  emit()
}

function setDevice(change: (d: Device) => Device) {
  device = change(readDevice())
  writeDevice(device)
  state = { ...state, ...device }
  emit()
}

onDeviceChange(() => {
  device = readDevice()
  state = { ...state, ...device }
  emit()
})

// ---------- Reading documents ----------

const millis = (v: unknown) => (v instanceof Timestamp ? v.toMillis() : Date.now())

type StoredItem = Omit<MenuItem, 'id'> & { position: number }

const section = (i: StoredItem) => {
  const at = SECTIONS.indexOf(i.category)
  return at < 0 ? SECTIONS.length : at
}

const toMenu = (data?: DocumentData): MenuItem[] =>
  Object.entries((data?.items ?? {}) as Record<string, StoredItem>)
    .sort(([, a], [, b]) => section(a) - section(b) || a.position - b.position)
    .map(([id, { position: _, ...item }]) => ({ ...item, id }))

const toTable = (id: string, data: DocumentData): Table => ({ id, number: data.number, createdAt: millis(data.createdAt) })

const toOrder = (id: string, tableId: string, d: DocumentData): Order => ({
  id,
  tableId,
  number: d.number,
  tableNumber: d.tableNumber,
  items: d.items,
  total: cartTotal(d.items),
  status: d.status,
  paid: d.paid,
  createdAt: millis(d.createdAt),
  ...(d.cancelledAt && { cancelledAt: millis(d.cancelledAt) }),
  ...(d.cancelledBy === 'guest' && { cancelledBy: 'guest' as const }),
})

const orderFrom = (d: QueryDocumentSnapshot) =>
  toOrder(d.id, d.ref.parent.parent!.id, d.data({ serverTimestamps: 'estimate' }))

/** Two queries feed one list. An order can briefly be in both; the later map entry wins. */
const mergeOrders = (...lists: Order[][]) =>
  [...new Map(lists.flat().map((o) => [o.id, o])).values()].sort((a, b) => a.number - b.number)

function explain(e: unknown): string {
  if (e instanceof StoreError) return e.message
  console.error(e)
  switch (e instanceof FirebaseError ? e.code : '') {
    case 'unavailable':
    case 'auth/network-request-failed':
      return 'No connection. Check the internet and try again.'
    case 'permission-denied':
      return 'The database refused this. The menu or your access may have changed, so refresh and try again.'
    case 'failed-precondition':
      return 'The database is still being set up. Wait a few minutes, then refresh.'
    case 'resource-exhausted':
      return "The database has reached today's limit."
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'That email or password is not right.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a few minutes and try again.'
    default:
      return 'Something went wrong. Please try again.'
  }
}

/** Turns Firebase errors into messages the screens can show. */
async function attempt<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } catch (e) {
    throw e instanceof StoreError ? e : new StoreError(explain(e))
  }
}

// ---------- Live connections ----------

/** Collects listeners; `ready` once each named source has reported. */
function connection(sources: string[]) {
  const stops: (() => void)[] = []
  const waiting = new Set(sources)
  const stale = new Set<string>()
  let live = true
  return {
    stops,
    get live() {
      return live
    },
    update(source: string, fromCache: boolean, change: Partial<Remote>) {
      if (!live) return
      // An empty answer from the cache only means "not connected yet".
      if (waiting.has(source) && fromCache) return setRemote({}, { status: access.status, offline: true })
      waiting.delete(source)
      if (fromCache) stale.add(source)
      else stale.delete(source)
      setRemote(change, { status: waiting.size ? 'loading' : 'ready', offline: stale.size > 0 })
    },
    set(next: Access) {
      if (live) setRemote(next.status === 'ready' ? {} : EMPTY, next)
    },
    fail(e: unknown) {
      if (live) setRemote({}, { status: 'error', offline: false, message: explain(e) })
    },
    close() {
      live = false
      stops.forEach((s) => s())
      setRemote(EMPTY, LOADING)
    },
  }
}

const watch = { includeMetadataChanges: true }

function connectTable(tableId: string) {
  const c = connection(['table', 'menu', 'open', 'cancelled'])
  const fail = (e: unknown) => c.fail(e)
  let open: Order[] = []
  let cancelled: Order[] = []
  c.stops.push(
    onSnapshot(tableRef(tableId), watch, (snap) => {
      if (snap.exists()) c.update('table', snap.metadata.fromCache, { tables: [toTable(snap.id, snap.data())] })
      else if (snap.metadata.fromCache) c.update('table', true, {})
      else {
        c.set({ status: 'missing', offline: false })
        c.close()
        setRemote({}, { status: 'missing', offline: false })
      }
    }, fail),
    onSnapshot(menuRef, watch, (snap) => c.update('menu', snap.metadata.fromCache, { menu: toMenu(snap.data()) }), fail),
    onSnapshot(query(ordersRef(tableId), where('open', '==', true)), watch, (snap) => {
      open = snap.docs.map(orderFrom)
      c.update('open', snap.metadata.fromCache, { orders: mergeOrders(cancelled, open) })
    }, fail),
    onSnapshot(
      query(ordersRef(tableId), where('cancelledAt', '>', Timestamp.fromMillis(Date.now() - 30 * 60_000))),
      watch,
      (snap) => {
        cancelled = snap.docs.map(orderFrom)
        c.update('cancelled', snap.metadata.fromCache, { orders: mergeOrders(open, cancelled) })
      },
      fail,
    ),
  )
  return () => c.close()
}

/** First sign-in: adds the menu and tables made in this browser earlier, or the samples. */
async function createRestaurant() {
  let start = seedState(newId)
  try {
    const earlier = JSON.parse(localStorage.getItem('restaurant.v1') ?? 'null')
    if (earlier?.menu?.length) start = { ...start, menu: earlier.menu, tables: earlier.tables ?? start.tables }
  } catch {
    // Unreadable earlier data: use the samples.
  }
  await runTransaction(db, async (tx) => {
    if ((await tx.get(menuRef)).exists()) return
    const items = Object.fromEntries(start.menu.map(({ id, ...item }, position) => [id, { ...item, position }]))
    tx.set(menuRef, { items })
    tx.set(counterRef, { value: 0 })
    for (const t of start.tables) tx.set(tableRef(t.id), { number: t.number, createdAt: serverTimestamp() })
  })
}

function connectOwner() {
  let c: ReturnType<typeof connection> | undefined
  const stopAuth = onAuthStateChanged(auth, (user) => {
    c?.close()
    c = connection(['menu', 'tables', 'open', 'closed', 'today'])
    const mine = c
    if (!user) return mine.set({ status: 'signed-out', offline: false })
    const fail = (e: unknown) => mine.fail(e)
    let open: Order[] = []
    let closed: Order[] = []
    let today: Order[] = []
    let phones = new Map<string, string>()
    const merged = (...lists: Order[][]) =>
      mergeOrders(...lists).map((o) => (phones.has(o.id) ? { ...o, phone: phones.get(o.id) } : o))
    const orders = (source: 'open' | 'closed' | 'today') => (snap: QuerySnapshot) => {
      const list = snap.docs.map(orderFrom)
      if (source === 'open') open = list
      else if (source === 'closed') closed = list
      else today = list
      mine.update(source, snap.metadata.fromCache, {
        orders: source === 'open' ? merged(closed, today, open) : merged(open, closed, today),
      })
    }
    mine.stops.push(
      onSnapshot(menuRef, watch, (snap) => {
        if (!snap.exists() && !snap.metadata.fromCache) createRestaurant().catch(fail)
        else mine.update('menu', snap.metadata.fromCache, { menu: toMenu(snap.data()) })
      }, fail),
      onSnapshot(query(collection(db, 'tables'), orderBy('number')), watch, (snap) => {
        mine.update('tables', snap.metadata.fromCache, { tables: snap.docs.map((d) => toTable(d.id, d.data())) })
      }, fail),
      onSnapshot(query(collectionGroup(db, 'orders'), where('open', '==', true), orderBy('createdAt')), watch, orders('open'), fail),
      onSnapshot(
        query(collectionGroup(db, 'orders'), where('open', '==', false), orderBy('createdAt', 'desc'), limit(CLOSED_SHOWN)),
        watch,
        orders('closed'),
        fail,
      ),
      // Not one of the awaited sources: orders must still show if numbers cannot load.
      onSnapshot(query(contactsRef, orderBy('createdAt', 'desc'), limit(CONTACTS_KEPT)), (snap) => {
        if (!mine.live) return
        phones = new Map(snap.docs.map((d) => [d.id, d.data().phone as string]))
        setRemote({ orders: merged(closed, today, open) })
      }, console.error),
      // The dashboard adds up the whole day, which can be more than CLOSED_SHOWN orders.
      onSnapshot(
        query(collectionGroup(db, 'orders'), where('open', '==', false), where('createdAt', '>=', Timestamp.fromMillis(new Date().setHours(0, 0, 0, 0))), orderBy('createdAt', 'desc')),
        watch,
        orders('today'),
        fail,
      ),
    )
  })
  return () => {
    stopAuth()
    c?.close()
  }
}

export function useTableAccess(tableId: string) {
  useEffect(() => connectTable(tableId), [tableId])
  return useSyncExternalStore(subscribe, getAccess)
}

export function useOwnerAccess() {
  useEffect(connectOwner, [])
  return useSyncExternalStore(subscribe, getAccess)
}

export function useMenu() {
  const [menu, setMenu] = useState<MenuItem[]>([])
  useEffect(() => {
    let here = true
    // Without the menu the home page still works; it just leaves that section out.
    getDoc(menuRef).then((snap) => here && setMenu(toMenu(snap.data())), console.error)
    return () => {
      here = false
    }
  }, [])
  return menu
}

/** A table counts as free while it has no open order. */
export function useFreeTables() {
  const [view, setView] = useState<FreeTables>({ status: 'loading', tables: [] })
  useEffect(() => {
    let tables: Table[] = []
    const busy = new Map<string, boolean>()
    const stops = new Map<string, () => void>()
    const show = () => {
      if (tables.every((t) => busy.has(t.id))) setView({ status: 'ready', tables: tables.map((t) => ({ ...t, busy: busy.get(t.id)! })) })
    }
    const fail = (e: unknown) => {
      console.error(e)
      setView({ status: 'error', tables: [] })
    }
    const stop = onSnapshot(query(collection(db, 'tables'), orderBy('number')), (snap) => {
      // An empty answer from the cache only means "not connected yet".
      if (snap.empty && snap.metadata.fromCache) return
      tables = snap.docs.map((d) => toTable(d.id, d.data()))
      for (const { id } of tables) {
        if (stops.has(id)) continue
        stops.set(id, onSnapshot(query(ordersRef(id), where('open', '==', true), limit(1)), (orders) => {
          if (orders.empty && orders.metadata.fromCache) return
          busy.set(id, !orders.empty)
          show()
        }, fail))
      }
      show()
    }, fail)
    return () => {
      stop()
      stops.forEach((s) => s())
    }
  }, [])
  return view
}

export const signIn = (email: string, password: string) =>
  attempt(async () => {
    await signInWithEmailAndPassword(auth, email.trim(), password)
  })

export const signOutOwner = () => attempt(() => signOut(auth))

// ---------- Customer ----------

export function setCartQty(tableId: string, itemId: string, qty: number) {
  setDevice((d) => {
    const cart = { ...d.carts[tableId] }
    if (qty <= 0) delete cart[itemId]
    else cart[itemId] = Math.min(qty, 50)
    return { ...d, carts: { ...d.carts, [tableId]: cart } }
  })
}

export function toggleFavourite(id: string) {
  setDevice((d) => ({
    ...d,
    favourites: d.favourites.includes(id) ? d.favourites.filter((f) => f !== id) : [...d.favourites, id],
  }))
}

/**
 * Two guests ordering at the same moment want the same order number. The rules
 * refuse the slower one, and Firebase does not retry refusals, so do it here.
 */
async function withRetry(work: () => Promise<void>) {
  for (let tries = 1; ; tries++) {
    try {
      return await work()
    } catch (e) {
      const retry = e instanceof FirebaseError && ['permission-denied', 'aborted'].includes(e.code)
      if (!retry || tries === 6) throw e
      await new Promise((r) => setTimeout(r, Math.random() * 250 * tries))
    }
  }
}

/** Undefined on a plain http address, where browsers turn hashing off. Such orders only staff can cancel. */
async function sha256(text: string) {
  if (!crypto.subtle) return undefined
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

export function placeOrder(tableId: string, typedPhone?: string) {
  const seen = new Map(state.menu.map((m) => [m.id, m]))
  // Dishes deleted from the menu are not shown in the cart, so they are not ordered.
  const cart = Object.entries(state.carts[tableId] ?? {}).filter(([id]) => seen.has(id))
  // Made once, so a retry after a dropped reply cannot create a second order.
  const ref = doc(ordersRef(tableId), newId())
  return attempt(async () => {
    const phone = cleanPhone(typedPhone)
    if (!cart.length) throw new StoreError('Your cart is empty.')
    if (cart.length > MAX_DISHES) throw new StoreError(`One order can have up to ${MAX_DISHES} different dishes. Please split it.`)
    const cancelKey = newId() + newId()
    const cancelHash = await sha256(cancelKey)
    // Kept before sending, so a dropped reply does not lose it.
    if (cancelHash) {
      setDevice((d) => ({
        ...d,
        cancelKeys: Object.fromEntries([...Object.entries(d.cancelKeys), [ref.id, cancelKey]].slice(-CANCEL_KEYS_KEPT)),
      }))
    }
    await withRetry(() => runTransaction(db, async (tx) => {
      const [table, menu, counter] = [await tx.get(tableRef(tableId)), await tx.get(menuRef), await tx.get(counterRef)]
      if (!table.exists()) throw new StoreError('This table is no longer available. Please ask the staff.')
      const current = new Map(toMenu(menu.data()).map((m) => [m.id, m]))
      const items: OrderLine[] = cart.map(([itemId, qty]) => {
        const item = current.get(itemId)
        if (!item?.available) throw new StoreError(`${seen.get(itemId)!.name} just sold out. Remove it to continue.`)
        if (item.price !== seen.get(itemId)!.price) {
          throw new StoreError(`The price of ${item.name} just changed. Check the total and confirm again.`)
        }
        return { itemId, name: item.name, price: item.price, qty }
      })
      const number = (counter.data()?.value ?? 0) + 1
      tx.set(ref, {
        number,
        tableNumber: table.data().number,
        items,
        status: 'placed',
        paid: false,
        open: true,
        createdAt: serverTimestamp(),
        ...(cancelHash && { cancelHash }),
      })
      // Orders can be read by anyone at the table, so the number is kept apart from them.
      if (phone) tx.set(doc(contactsRef, ref.id), { tableId, phone, createdAt: serverTimestamp() })
      tx.update(counterRef, { value: number })
    }))
    setDevice((d) => ({ ...d, carts: { ...d.carts, [tableId]: {} } }))
  })
}

export const orderedHere = (id: string) => id in device.cancelKeys

export const cancelMyOrder = (id: string) =>
  attempt(async () => {
    const known = state.orders.find((o) => o.id === id)
    const cancelKey = device.cancelKeys[id]
    if (!known || !cancelKey) throw new StoreError('Only the phone that placed this order can cancel it. Please ask our staff.')
    const ref = doc(ordersRef(known.tableId), id)
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref)
      if (!snap.exists()) throw new StoreError('That order no longer exists.')
      checkGuestCancel(toOrder(id, known.tableId, snap.data()))
      tx.update(ref, { status: 'cancelled', open: false, cancelledAt: serverTimestamp(), cancelledBy: 'guest', cancelKey })
    })
  })

// ---------- Owner ----------

function updateOrder(id: string, change: (o: Order) => Partial<Order>) {
  return attempt(async () => {
    const known = state.orders.find((o) => o.id === id)
    if (!known) throw new StoreError('That order no longer exists.')
    const ref = doc(ordersRef(known.tableId), id)
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref)
      if (!snap.exists()) throw new StoreError('That order no longer exists.')
      const before = toOrder(id, known.tableId, snap.data())
      const changes = change(before)
      tx.update(ref, {
        ...changes,
        ...(changes.status === 'cancelled' && { cancelledAt: serverTimestamp() }),
        open: !isClosed({ ...before, ...changes }),
      })
    })
  })
}

export const advanceOrder = (id: string, from: OrderStatus) => updateOrder(id, (o) => ({ status: advanced(o, from) }))

export const cancelOrder = (id: string) =>
  updateOrder(id, (o) => {
    checkCancel(o)
    return { status: 'cancelled' }
  })

export const markPaid = (id: string) =>
  updateOrder(id, (o) => {
    checkPay(o)
    return { paid: true }
  })

export const addTable = (number: number) =>
  attempt(async () => {
    checkTableNumber(state, number)
    await setDoc(tableRef(newId()), { number, createdAt: serverTimestamp() })
  })

export const removeTable = (id: string) =>
  attempt(async () => {
    if (state.orders.some((o) => o.tableId === id && !isClosed(o))) throw new StoreError(TABLE_BUSY)
    await deleteDoc(tableRef(id))
  })

export const saveMenuItem = (input: MenuItemInput) =>
  attempt(async () => {
    const item = checkItem(input)
    const id = input.id ?? newId()
    await runTransaction(db, async (tx) => {
      const items = ((await tx.get(menuRef)).data()?.items ?? {}) as Record<string, StoredItem>
      if (input.id && !items[id]) throw new StoreError('That item was deleted on another device.')
      const position = items[id]?.position ?? Math.max(-1, ...Object.values(items).map((i) => i.position)) + 1
      tx.update(menuRef, { [`items.${id}`]: { ...item, position } })
    })
  })

export const setAvailable = (id: string, available: boolean) =>
  attempt(async () => {
    if (!state.menu.some((m) => m.id === id)) throw new StoreError('That item was deleted.')
    await updateDoc(menuRef, { [`items.${id}.available`]: available })
  })

export const deleteMenuItem = (id: string) => attempt(() => updateDoc(menuRef, { [`items.${id}`]: deleteField() }))
