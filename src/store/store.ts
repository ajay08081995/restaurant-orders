// The one place screens get data from. It picks the storage backend:
// Firebase when keys are set (shared between devices), otherwise this browser.
import { useSyncExternalStore } from 'react'
import type { Backend } from './backend'
import { firebaseConfig } from './config'

const backend: Backend = firebaseConfig ? await import('./cloud') : await import('./local')

export const {
  cloud, useTableAccess, useOwnerAccess, useMenu, useFreeTables, signIn, signOutOwner, setCartQty, toggleFavourite, placeOrder,
  orderedHere, cancelMyOrder, advanceOrder, cancelOrder, markPaid, addTable, removeTable, saveMenuItem, setAvailable, deleteMenuItem,
} = backend

export const useStore = () => useSyncExternalStore(backend.subscribe, backend.getState)

export * from './logic'
