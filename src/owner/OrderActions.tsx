import { canCancel, cancelOrder, markPaid } from '../store/store'
import type { Order } from '../store/types'
import { HoldButton } from '../ui/HoldButton'
import { OriginMenu } from '../ui/OriginMenu'

export const OrderActions = ({ order: o, run }: { order: Order; run: (action: () => unknown) => unknown }) => (
  <OriginMenu label={`Actions for order ${o.number}`}>
    {(close) => (
      <>
        {o.paid ? <p className="menu-note">Already paid</p> : (
          <button type="button" onClick={() => { run(() => markPaid(o.id)); close() }}>Mark as paid</button>
        )}
        {canCancel(o) && (
          <HoldButton label="Hold to cancel order" onConfirm={() => { run(() => cancelOrder(o.id)); close() }} />
        )}
      </>
    )}
  </OriginMenu>
)
