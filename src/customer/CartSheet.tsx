import { useState } from 'react'
import { cartTotal, placeOrder } from '../store/store'
import type { MenuItem } from '../store/types'
import { Modal } from '../ui/Modal'
import { ProgressButton } from '../ui/ProgressButton'
import { messageOf, money } from '../ui/shared'
import { Stepper } from './Stepper'

type Line = MenuItem & { qty: number }

export function CartSheet({ tableId, lines, onQty, onClose, onPlaced }: {
  tableId: string
  lines: Line[]
  onQty: (id: string, qty: number) => void
  onClose: () => void
  onPlaced: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [phone, setPhone] = useState('')
  // Placing the order empties the cart; keep showing what was sent until we leave.
  const [sent, setSent] = useState<Line[] | null>(null)
  const list = sent ?? lines
  const soldOut = list.some((l) => !l.available)

  return (
    <Modal title="Your order" onClose={onClose} locked={busy}>
      <ul className="cart-lines" inert={busy}>
        {list.map((l) => (
          <li key={l.id}>
            <div>
              <strong>{l.name}</strong>
              <span className="muted">{l.available ? money(l.price * l.qty) : 'Sold out'}</span>
            </div>
            {l.available ? (
              <Stepper name={l.name} qty={l.qty} onChange={(n) => onQty(l.id, n)} />
            ) : (
              <button type="button" className="link" onClick={() => onQty(l.id, 0)}>Remove</button>
            )}
          </li>
        ))}
      </ul>
      {!list.length && <p className="empty">Nothing here yet. Add a dish from the menu.</p>}
      <div className="total"><span>Total</span><strong>{money(cartTotal(list))}</strong></div>
      <label className="phone">
        Mobile number (optional)
        <input type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={phone} disabled={busy} onChange={(e) => setPhone(e.target.value)} />
        <span className="muted">So our staff can reach you about this order. Only the restaurant sees it.</span>
      </label>
      <p className="muted">Pay at the counter after your meal.</p>
      {soldOut && <p className="notice error">One dish has just sold out. Remove it to place your order.</p>}
      <div role="alert">{error && !soldOut && <p className="notice error">{error}</p>}</div>
      <ProgressButton
        label="Place order"
        disabled={!list.length || soldOut}
        onBusy={(b) => {
          setBusy(b)
          if (b) setError('')
        }}
        action={() => {
          setSent(lines)
          return placeOrder(tableId, phone)
        }}
        onError={(e) => {
          setSent(null)
          setError(messageOf(e))
        }}
        onDone={onPlaced}
      />
    </Modal>
  )
}
