import { useMemo, useState } from 'react'
import { Icon } from '../components/Icon'
import { useStore } from '../store'
import { PRODUCTS, type Category } from '../data'
import type { Tab } from '../components/BottomNav'
import { money } from '../utils'

const FILTERS: Category[] = ['All', 'Grains', 'Oils', 'Pasta', 'Fresh', 'Household', 'Pantry']

type Props = {
  onNavigate: (tab: Tab) => void
  onAddItem: () => void
  onCheckout: () => void
}

export function HomeScreen({ onNavigate, onAddItem, onCheckout }: Props) {
  const {
    entries,
    total,
    budget,
    checked,
    toggleChecked,
    checkAll,
    completedCount,
    unreadCount,
    removeCustomItem,
    showToast,
    addProduct,
    products,
  } = useStore()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Category>('All')

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return entries.filter(
      (entry) =>
        (filter === 'All' || entry.category === filter) &&
        entry.name.toLowerCase().includes(needle),
    )
  }, [entries, filter, query])

  const suggestions = useMemo(
    () =>
      products
        .filter((product) => !entries.some((entry) => entry.productId === product.id))
        .slice(0, 6),
    [entries, products],
  )

  const pct = budget > 0 ? Math.min(100, Math.round((total / budget) * 100)) : 0
  const remaining = Math.max(0, budget - total)
  const allDone = entries.length > 0 && completedCount === entries.length
  const open = entries.length - completedCount

  return (
    <section className="screen">
      <header className="topbar">
        <div className="identity">
          <div className="avatar" aria-hidden="true">
            SA
          </div>
          <div className="identity__text">
            <p className="eyebrow">{greeting}</p>
            <h1 className="greeting">
              Sahra<span>.</span>
            </h1>
          </div>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onNavigate('notifications')}
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        >
          <Icon name="bell" size={21} />
          {unreadCount > 0 && <span className="icon-btn__dot" aria-hidden="true" />}
        </button>
      </header>

      <label className="search">
        <Icon name="search" size={18} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search your list"
          aria-label="Search your list"
        />
        {query && (
          <button
            type="button"
            className="search__clear"
            onClick={() => setQuery('')}
            aria-label="Clear search"
          >
            <Icon name="close" size={14} />
          </button>
        )}
      </label>

      <div className="hero">
        <div className="hero__glow" aria-hidden="true" />
        <div className="hero__top">
          <span className="hero__badge">
            <Icon name="sparkle" size={13} /> Weekly budget
          </span>
          <span className="hero__pct">{pct}%</span>
        </div>
        <p className="hero__amount">
          {money(total)}
          <span> / {money(budget)}</span>
        </p>
        <p className="hero__sub">
          {allDone
            ? 'Everything is checked off — beautifully done.'
            : `${completedCount} of ${entries.length} items checked off`}
        </p>
        <div
          className="hero__bar"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Budget used"
        >
          <span style={{ width: `${pct}%` }} />
        </div>
        <div className="hero__foot">
          <span>{remaining > 0 ? `${money(remaining)} left to spend` : 'Budget fully planned'}</span>
          <button type="button" className="hero__cta" onClick={onAddItem}>
            <Icon name="plus" size={14} strokeWidth={2.2} /> Add item
          </button>
        </div>
      </div>

      <div className="metrics">
        <div className="metric">
          <b>{entries.length}</b>
          <span>Items</span>
        </div>
        <div className="metric">
          <b>{completedCount}</b>
          <span>Done</span>
        </div>
        <div className="metric">
          <b>{open}</b>
          <span>To go</span>
        </div>
      </div>

      {entries.length > 0 && (
        <button type="button" className="checkout-cta" onClick={onCheckout}>
          <span className="checkout-cta__icon" aria-hidden="true">
            <Icon name="truck" size={19} />
          </span>
          <span className="checkout-cta__text">
            <b>Place order</b>
            <small>
              {entries.length} {entries.length === 1 ? 'item' : 'items'} · {money(total)} ·{' '}
              {allDone ? 'all checked' : `${open} to go`}
            </small>
          </span>
          <Icon name="chevron" size={16} />
        </button>
      )}

      <div className="chips" role="tablist" aria-label="Filter list by category">
        {FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={filter === option}
            className={`chip${filter === option ? ' is-active' : ''}`}
            onClick={() => setFilter(option)}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="section-head">
        <h2>Your list</h2>
        <button type="button" className="link-btn" onClick={checkAll} disabled={entries.length === 0}>
          {allDone ? 'Uncheck all' : 'Check all'}
          <Icon name="check" size={13} strokeWidth={2.4} />
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          <span className="empty__icon">
            <Icon name={entries.length === 0 ? 'bag' : 'search'} size={24} />
          </span>
          <h3>{entries.length === 0 ? 'Your list is empty' : 'Nothing matches that'}</h3>
          <p>
            {entries.length === 0
              ? 'Add your first item, or browse the market for inspiration.'
              : 'Try a different category or clear the search.'}
          </p>
          <button
            type="button"
            className="btn-primary btn-primary--inline"
            onClick={entries.length === 0 ? onAddItem : () => { setQuery(''); setFilter('All') }}
          >
            {entries.length === 0 ? 'Add an item' : 'Reset filters'}
          </button>
        </div>
      ) : (
        <ul className="list">
          {filtered.map((entry, index) => {
            const done = Boolean(checked[entry.id])
            return (
              <li
                key={entry.id}
                className={`row${done ? ' is-done' : ''}`}
                style={{ animationDelay: `${index * 45}ms` }}
              >
                <button
                  type="button"
                  className="row__main"
                  onClick={() => toggleChecked(entry.id)}
                  aria-pressed={done}
                  aria-label={`${done ? 'Uncheck' : 'Check'} ${entry.name}`}
                >
                  <span className={`tile tile--${entry.tint}`} aria-hidden="true">
                    <Icon name={entry.icon} size={20} />
                  </span>
                  <span className="row__text">
                    <span className="row__name">{entry.name}</span>
                    <span className="row__meta">
                      {entry.quantity}
                      {entry.qty > 1 ? ` · ${entry.qty}×` : ''} · {entry.category}
                    </span>
                  </span>
                </button>
                <span className="row__price">{money(entry.price * entry.qty)}</span>
                <span className={`check${done ? ' is-on' : ''}`} aria-hidden="true">
                  <Icon name="check" size={14} strokeWidth={2.6} />
                </span>
                {entry.custom && (
                  <button
                    type="button"
                    className="row__remove"
                    onClick={() => {
                      removeCustomItem(entry.id)
                      showToast(`${entry.name} removed`)
                    }}
                    aria-label={`Remove ${entry.name}`}
                  >
                    <Icon name="close" size={13} />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {suggestions.length > 0 && (
        <>
          <div className="section-head">
            <h2>Popular near you</h2>
            <button type="button" className="link-btn" onClick={() => onNavigate('explore')}>
              Explore <Icon name="chevron" size={13} />
            </button>
          </div>
          <div className="rail">
            {suggestions.map((product) => (
              <article className="pcard pcard--rail" key={product.id}>
                <span className={`pcard__tile tile--${product.tint}`} aria-hidden="true">
                  <Icon name={product.icon} size={30} />
                </span>
                <h3 className="pcard__name">{product.name}</h3>
                <p className="pcard__meta">{product.quantity}</p>
                <div className="pcard__foot">
                  <span className="pcard__price">{money(product.price)}</span>
                  <button
                    type="button"
                    className="add-btn"
                    onClick={() => {
                      addProduct(product.id)
                      showToast(`${product.name} added to your list`)
                    }}
                    aria-label={`Add ${product.name} to your list`}
                  >
                    <Icon name="plus" size={16} strokeWidth={2.2} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <p className="fineprint">
        <Icon name="shield" size={13} /> Synced with your household list — no account needed.
      </p>
    </section>
  )
}
