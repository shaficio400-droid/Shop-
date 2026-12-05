import { useMemo, useState } from 'react'
import { Icon } from '../components/Icon'
import { useStore } from '../store'
import { CATEGORIES, type Category } from '../data'
import type { Tab } from '../components/BottomNav'
import { money } from '../utils'

type Props = {
  onNavigate: (tab: Tab) => void
}

export function ExploreScreen({ onNavigate }: Props) {
  const { addProduct, decrementProduct, quantityOf, entries, showToast, products: catalog } =
    useStore()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category>('All')

  const products = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return catalog.filter(
      (product) =>
        (category === 'All' || product.category === category) &&
        product.name.toLowerCase().includes(needle),
    )
  }, [catalog, category, query])

  return (
    <section className="screen">
      <header className="topbar">
        <div>
          <p className="eyebrow">Market</p>
          <h1 className="screen-title">Explore</h1>
        </div>
        <button
          type="button"
          className="pill-btn"
          onClick={() => onNavigate('home')}
          aria-label={`${entries.length} items on your list`}
        >
          <Icon name="bag" size={17} />
          <span>{entries.length}</span>
        </button>
      </header>

      <label className="search">
        <Icon name="search" size={18} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search groceries & home"
          aria-label="Search groceries and home items"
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

      <div className="chips" role="tablist" aria-label="Product categories">
        {CATEGORIES.map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={category === option}
            className={`chip${category === option ? ' is-active' : ''}`}
            onClick={() => setCategory(option)}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="promo">
        <div className="promo__rings" aria-hidden="true" />
        <div className="promo__text">
          <span className="promo__eyebrow">Fresh this week</span>
          <h2>Market picks, delivered with care</h2>
          <button type="button" className="promo__cta" onClick={() => setCategory('Fresh')}>
            Shop fresh <Icon name="arrow" size={14} strokeWidth={2.1} />
          </button>
        </div>
        <span className="promo__icon" aria-hidden="true">
          <Icon name="leaf" size={26} />
        </span>
      </div>

      <div className="section-head">
        <h2>{category === 'All' ? 'All products' : category}</h2>
        <span className="count-note">{products.length} items</span>
      </div>

      {products.length === 0 ? (
        <div className="empty">
          <span className="empty__icon">
            <Icon name="search" size={24} />
          </span>
          <h3>No products found</h3>
          <p>Try another keyword or browse a different category.</p>
          <button
            type="button"
            className="btn-primary btn-primary--inline"
            onClick={() => {
              setQuery('')
              setCategory('All')
            }}
          >
            Show everything
          </button>
        </div>
      ) : (
        <div className="grid">
          {products.map((product, index) => {
            const qty = quantityOf(product.id)
            return (
              <article
                key={product.id}
                className="pcard"
                style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }}
              >
                <span className={`pcard__tile tile--${product.tint}`} aria-hidden="true">
                  <Icon name={product.icon} size={30} />
                </span>
                <div>
                  <h3 className="pcard__name">{product.name}</h3>
                  <p className="pcard__meta">
                    {product.quantity} · {product.category}
                  </p>
                </div>
                <div className="pcard__foot">
                  <span className="pcard__price">{money(product.price)}</span>
                  {qty > 0 ? (
                    <div className="stepper">
                      <button
                        type="button"
                        onClick={() => decrementProduct(product.id)}
                        aria-label={`Remove one ${product.name}`}
                      >
                        <Icon name="minus" size={13} strokeWidth={2.4} />
                      </button>
                      <span aria-label={`${qty} in your list`}>{qty}</span>
                      <button
                        type="button"
                        onClick={() => addProduct(product.id)}
                        aria-label={`Add one more ${product.name}`}
                      >
                        <Icon name="plus" size={13} strokeWidth={2.4} />
                      </button>
                    </div>
                  ) : (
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
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      <p className="fineprint">
        <Icon name="truck" size={14} /> Local prices, updated by the community.
      </p>
    </section>
  )
}
