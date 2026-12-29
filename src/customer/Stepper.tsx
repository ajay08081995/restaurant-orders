import { MinusIcon, PlusIcon } from '../ui/icons'

export function Stepper({ name, qty, onChange }: { name: string; qty: number; onChange: (qty: number) => void }) {
  if (!qty) {
    return <button type="button" className="add" aria-label={`Add ${name}`} onClick={() => onChange(1)}>Add</button>
  }
  return (
    <span className="stepper" role="group" aria-label={`${name} quantity`}>
      <button type="button" aria-label={`One less ${name}`} onClick={() => onChange(qty - 1)}><MinusIcon /></button>
      <span aria-live="polite">{qty}</span>
      <button type="button" aria-label={`One more ${name}`} disabled={qty >= 50} onClick={() => onChange(qty + 1)}><PlusIcon /></button>
    </span>
  )
}
