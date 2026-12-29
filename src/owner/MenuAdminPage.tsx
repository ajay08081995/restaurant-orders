import { useState } from 'react'
import { deleteMenuItem, saveMenuItem, setAvailable, useStore } from '../store/store'
import type { MenuItem } from '../store/types'
import { HoldButton } from '../ui/HoldButton'
import { Modal } from '../ui/Modal'
import { OriginMenu } from '../ui/OriginMenu'
import { SquashToggle } from '../ui/SquashToggle'
import { money, Picture, useAction, VegMark } from '../ui/shared'

function ItemForm({ item, categories, onClose }: { item?: MenuItem; categories: string[]; onClose: () => void }) {
  const [isVeg, setIsVeg] = useState(item?.isVeg ?? true)
  const { run, notice, busy } = useAction()

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const text = (name: string) => String(data.get(name) ?? '')
    const saved = await run(() =>
      saveMenuItem({
        id: item?.id,
        name: text('name'),
        description: text('description'),
        price: Number(text('price')),
        category: text('category'),
        image: text('image'),
        isVeg,
        available: item?.available ?? true,
      }),
    )
    if (saved) onClose()
  }

  return (
    <Modal title={item ? 'Edit item' : 'Add item'} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Name<input name="name" required maxLength={60} defaultValue={item?.name} /></label>
        <label>Description<input name="description" maxLength={120} defaultValue={item?.description} /></label>
        <div className="form-pair">
          <label>Price (₹)<input name="price" type="number" inputMode="decimal" min="0.01" step="0.01" required defaultValue={item?.price} /></label>
          <label>
            Category
            <input name="category" required maxLength={30} list="categories" defaultValue={item?.category} />
            <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          </label>
        </div>
        <label>Emoji or photo link<input name="image" placeholder="🍛 or https://…" defaultValue={item?.image} /></label>
        <SquashToggle checked={isVeg} onChange={setIsVeg} label="Vegetarian" />
        {notice}
        <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : item ? 'Save changes' : 'Add item'}</button>
      </form>
    </Modal>
  )
}

export function MenuAdminPage() {
  const { menu } = useStore()
  const { run, notice } = useAction()
  const [editing, setEditing] = useState<MenuItem | 'new' | null>(null)
  const categories = [...new Set(menu.map((m) => m.category))]

  return (
    <>
      <div className="page-head">
        <h1>Menu</h1>
        <button type="button" className="btn primary" onClick={() => setEditing('new')}>Add item</button>
      </div>
      {notice}
      {categories.map((c) => (
        <section key={c} className="admin-group">
          <h2>{c}</h2>
          <ul>
            {menu.filter((m) => m.category === c).map((m) => (
              <li key={m.id} className={m.available ? '' : 'unavailable'}>
                <Picture image={m.image} className="small" />
                <div className="admin-name">
                  <strong><VegMark veg={m.isVeg} /> {m.name}</strong>
                  <span className="muted">{money(m.price)}{!m.available && ' · Sold out'}</span>
                </div>
                <SquashToggle hideLabel label={`${m.name} available`} checked={m.available} onChange={(v) => run(() => setAvailable(m.id, v))} />
                <OriginMenu label={`Actions for ${m.name}`}>
                  {(close) => (
                    <>
                      <button type="button" onClick={() => { close(); setEditing(m) }}>Edit item</button>
                      <HoldButton label="Hold to delete item" onConfirm={() => { run(() => deleteMenuItem(m.id)); close() }} />
                    </>
                  )}
                </OriginMenu>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!menu.length && <p className="empty">The menu is empty. Add your first item.</p>}
      {editing && <ItemForm item={editing === 'new' ? undefined : editing} categories={categories} onClose={() => setEditing(null)} />}
    </>
  )
}
