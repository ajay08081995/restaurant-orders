// In Firebase mode, carts, favourites and cancel keys still belong to each customer's own phone.
import type { State } from './types'

const KEY = 'restaurant.device.v1'
export type Device = Pick<State, 'carts' | 'favourites'> & {
  /** Order id -> the secret that lets this phone cancel that order. */
  cancelKeys: Record<string, string>
}

export function readDevice(): Device {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return { carts: saved.carts ?? {}, favourites: saved.favourites ?? [], cancelKeys: saved.cancelKeys ?? {} }
  } catch {
    return { carts: {}, favourites: [], cancelKeys: {} }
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
