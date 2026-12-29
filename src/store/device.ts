// In Firebase mode, carts and favourites still belong to each customer's own phone.
import type { State } from './types'

const KEY = 'restaurant.device.v1'
export type Device = Pick<State, 'carts' | 'favourites'>

export function readDevice(): Device {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return { carts: saved.carts ?? {}, favourites: saved.favourites ?? [] }
  } catch {
    return { carts: {}, favourites: [] }
  }
}

export function writeDevice(device: Device) {
  try {
    localStorage.setItem(KEY, JSON.stringify(device))
  } catch {
    // Private browsing can refuse storage. The cart still works until the page closes.
  }
}

export const onDeviceChange = (listener: () => void) =>
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) listener()
  })
