import { useEffect, useState } from 'react'
import { Icon } from './Icon'
import { Sheet } from './Sheet'
import { useStore } from '../store'
import { money } from '../utils'

type Props = {
  open: boolean
  onClose: () => void
}

export function CheckoutSheet({ open, onClose }: Props) {
  const {
    entries,
    total,
    budget,
    address,
    slots,
    placing,
    checkout,
    lastOrder,
    clearLastOrder,
    showToast,
  } = useStore()

  const [addressValue, setAddressValue] = useState(address)
  const [slot, setSlot] = useState(slots[0] ?? '')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setAddressValue(address)
    setSlot(slots[0] ?? '')
    setError(null)
    clearLastOrder()
    // Reset only when the sheet opens; `address`/`slots` refresh from the server.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const order = lastOrder

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = addressValue.trim()
    if (trimmed.length < 4) {
      setError('Add a delivery address so the courier can find you.')
      return
    }
    setError(null)
    const placed = await checkout(trimmed, slot)
    if (!placed) {
      setError('That order could not be placed. Check your connection and try again.')
      return
    }
    showToast(`Order ${placed.code} placed`)
  }

  if (order) {
    return (
      <Sheet open={open} onClose={onClose} title="Order confirmed" subtitle={`Reference ${order.code}`}>
        <div className="order-confirm">
          <span className="order-confirm__icon" aria-hidden="true">
            <Icon name="check" size={30} strokeWidth={2.6} />
          </span>
          <h3>You are all set, Sahra</h3>
          <p>
            {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'} confirmed for{' '}
            <b>{money(order.total)}</b>. We saved this order on the Shop server.
          </p>
          <div className="order-confirm__rows">
            <div className="order-confirm__row">
              <span>Status</span>
              <b className="status-pill">{order.status}</b>
            </div>
            <div className="order-confirm__row">
              <span>Delivery</span>
              <b>{order.slot}</b>
            </div>
            <div className="order-confirm__row">
              <span>Address</span>
              <b>{order.address}</b>
            </div>
            <div className="order-confirm__row">
              <span>Reference</span>
              <b>{order.code}</b>
            </div>
          </div>
          <ul className="order-lines">
            {order.items.map((line, index) => (
              <li key={`${line.name}-${index}`}>
                <span>
                  {line.qty}× {line.name}
                </span>
                <b>{money(line.price * line.qty)}</b>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </Sheet>
    )
  }

  const remaining = budget - total

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Review & place order"
      subtitle="Delivered from your local market."
    >
      {entries.length === 0 ? (
        <div className="empty">
          <span className="empty__icon">
            <Icon name="bag" size={24} />
          </span>
          <h3>Nothing to order yet</h3>
          <p>Add a few items to your list first, then place the order.</p>
          <button type="button" className="btn-primary btn-primary--inline" onClick={onClose}>
            Back to my list
          </button>
        </div>
      ) : (
        <form className="form" onSubmit={submit}>
          <ul className="checkout-lines">
            {entries.map((entry) => (
              <li key={entry.id} className="checkout-line">
                <span className={`tile tile--${entry.tint}`} aria-hidden="true">
                  <Icon name={entry.icon} size={18} />
                </span>
                <span className="checkout-line__name">
                  {entry.name}
                  <small>
                    {entry.quantity}
                    {entry.qty > 1 ? ` · ${entry.qty}×` : ''}
                  </small>
                </span>
                <b>{money(entry.price * entry.qty)}</b>
              </li>
            ))}
          </ul>

          <div className="checkout-total">
            <span>
              Total · {entries.length} {entries.length === 1 ? 'item' : 'items'}
            </span>
            <b>{money(total)}</b>
          </div>
          <p className="checkout-note">
            {remaining >= 0
              ? `${money(remaining)} stays inside your ${money(budget)} weekly budget.`
              : `${money(Math.abs(remaining))} over your ${money(budget)} weekly budget.`}
          </p>

          <div className="field">
            <label htmlFor="checkout-address">Delivery address</label>
            <input
              id="checkout-address"
              className="input"
              value={addressValue}
              onChange={(event) => setAddressValue(event.target.value)}
              placeholder="Street, district, city"
              autoComplete="street-address"
            />
          </div>

          <div className="field">
            <span className="field__label">Delivery window</span>
            <div className="slot-list" role="radiogroup" aria-label="Delivery window">
              {slots.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={slot === option}
                  className={`slot${slot === option ? ' is-active' : ''}`}
                  onClick={() => setSlot(option)}
                >
                  <span>{option}</span>
                  {slot === option && <Icon name="check" size={14} strokeWidth={2.6} />}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary" disabled={placing}>
            {placing ? 'Placing order…' : `Place order · ${money(total)}`}
          </button>
        </form>
      )}
    </Sheet>
  )
}
