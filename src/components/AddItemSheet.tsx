import { useEffect, useState } from 'react'
import { Sheet } from './Sheet'
import { useStore } from '../store'
import type { Category } from '../data'

const CATEGORY_OPTIONS: Exclude<Category, 'All'>[] = [
  'Fresh',
  'Grains',
  'Oils',
  'Pasta',
  'Pantry',
  'Household',
]

type Props = {
  open: boolean
  onClose: () => void
}

export function AddItemSheet({ open, onClose }: Props) {
  const { addCustomItem, showToast } = useStore()
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState('1 xabo')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState<Exclude<Category, 'All'>>('Fresh')

  useEffect(() => {
    if (!open) return
    setName('')
    setQuantity('1 xabo')
    setPrice('')
    setCategory('Fresh')
  }, [open])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    addCustomItem({ name: trimmed, quantity, price: Number(price) || 0, category })
    showToast(`${trimmed} added to your list`)
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Add to your list"
      subtitle="Anything you need — it stays on this device."
    >
      <form onSubmit={handleSubmit} className="form">
        <div className="field">
          <label htmlFor="item-name">Item name</label>
          <input
            id="item-name"
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Basbaas"
            autoComplete="off"
            required
          />
        </div>
        <div className="row-2">
          <div className="field">
            <label htmlFor="item-qty">Quantity</label>
            <input
              id="item-qty"
              className="input"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="1 xabo"
            />
          </div>
          <div className="field">
            <label htmlFor="item-price">Price ($)</label>
            <input
              id="item-price"
              className="input"
              value={price}
              onChange={(event) => setPrice(event.target.value.replace(/[^\d.]/g, ''))}
              placeholder="0"
              inputMode="decimal"
            />
          </div>
        </div>
        <div className="field">
          <span className="field__label">Category</span>
          <div className="chips chips--wrap">
            {CATEGORY_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={`chip${category === option ? ' is-active' : ''}`}
                onClick={() => setCategory(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        <button type="submit" className="btn-primary" disabled={!name.trim()}>
          Add item
        </button>
      </form>
    </Sheet>
  )
}
