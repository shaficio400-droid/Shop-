import { useState } from 'react'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'
import { useStore } from '../store'
import { money } from '../utils'

export function ProfileScreen() {
  const {
    theme,
    toggleTheme,
    entries,
    completedCount,
    total,
    budget,
    adjustBudget,
    notificationsOn,
    toggleNotifications,
    resetApp,
    showToast,
    orders,
  } = useStore()
  const [aboutOpen, setAboutOpen] = useState(false)

  const saved = Math.max(0, budget - total)

  return (
    <section className="screen">
      <header className="topbar">
        <div>
          <p className="eyebrow">Account</p>
          <h1 className="screen-title">Profile</h1>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
        </button>
      </header>

      <div className="profile-card">
        <div className="profile-card__rings" aria-hidden="true" />
        <div className="profile-card__row">
          <div className="profile-card__avatar" aria-hidden="true">
            SA
          </div>
          <div>
            <h2>Sahra Ahmed</h2>
            <p>Mogadishu · Household list</p>
          </div>
        </div>
        <span className="profile-card__pill">
          <Icon name="shield" size={13} /> Local profile — no sign-in needed
        </span>
      </div>

      <div className="stats">
        <div className="stat">
          <b>{entries.length}</b>
          <span>On list</span>
        </div>
        <div className="stat">
          <b>{completedCount}</b>
          <span>Done</span>
        </div>
        <div className="stat">
          <b>{money(saved)}</b>
          <span>Under budget</span>
        </div>
      </div>

      <p className="group-title">Orders</p>
      {orders.length === 0 ? (
        <div className="orders-empty">
          <span className="orders-empty__icon" aria-hidden="true">
            <Icon name="truck" size={19} />
          </span>
          <div>
            <b>No orders yet</b>
            <p>Place an order from your list and the receipt appears here.</p>
          </div>
        </div>
      ) : (
        <div className="orders">
          {orders.slice(0, 5).map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card__top">
                <b>{order.code}</b>
                <span className="status-pill">{order.status}</span>
              </div>
              <p className="order-card__meta">
                {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'} · {money(order.total)}
              </p>
              <div className="order-card__foot">
                <span>
                  <Icon name="clock" size={13} /> {order.slot}
                </span>
                <span>{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="group-title">Preferences</p>
      <div className="settings">
        <button type="button" className="setting" onClick={toggleTheme}>
          <span className="setting__icon">
            <Icon name={theme === 'dark' ? 'moon' : 'sun'} size={17} />
          </span>
          <span className="setting__label">
            Appearance
            <small>{theme === 'dark' ? 'Dark — easy on the eyes' : 'Light — bright and clean'}</small>
          </span>
          <span className={`switch${theme === 'dark' ? ' is-on' : ''}`} aria-hidden="true">
            <span />
          </span>
        </button>

        <button type="button" className="setting" onClick={toggleNotifications}>
          <span className="setting__icon">
            <Icon name="bell" size={17} />
          </span>
          <span className="setting__label">
            Smart notifications
            <small>Reminders, offers and delivery updates</small>
          </span>
          <span className={`switch${notificationsOn ? ' is-on' : ''}`} aria-hidden="true">
            <span />
          </span>
        </button>

        <div className="setting">
          <span className="setting__icon">
            <Icon name="card" size={17} />
          </span>
          <span className="setting__label">
            Weekly budget
            <small>Adjust your planning target</small>
          </span>
          <span className="budget-stepper">
            <button type="button" onClick={() => adjustBudget(-10)} aria-label="Decrease budget">
              <Icon name="minus" size={12} strokeWidth={2.6} />
            </button>
            <b>{money(budget)}</b>
            <button type="button" onClick={() => adjustBudget(10)} aria-label="Increase budget">
              <Icon name="plus" size={12} strokeWidth={2.6} />
            </button>
          </span>
        </div>
      </div>

      <p className="group-title">Details</p>
      <div className="settings">
        <div className="setting">
          <span className="setting__icon">
            <Icon name="globe" size={17} />
          </span>
          <span className="setting__label">Language</span>
          <span className="setting__value">English</span>
        </div>
        <div className="setting">
          <span className="setting__icon">
            <Icon name="tag" size={17} />
          </span>
          <span className="setting__label">Currency</span>
          <span className="setting__value">USD ($)</span>
        </div>
        <button type="button" className="setting" onClick={() => setAboutOpen(true)}>
          <span className="setting__icon">
            <Icon name="help" size={17} />
          </span>
          <span className="setting__label">About Shop</span>
          <span className="setting__value">v1.0</span>
          <Icon name="chevron" size={15} />
        </button>
      </div>

      <button type="button" className="danger-btn" onClick={resetApp}>
        Reset app data
      </button>
      <p className="fineprint">
        <Icon name="shield" size={13} /> Your list and orders are saved on the Shop server for this
        device.
      </p>

      <Sheet
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title="About Shop"
        subtitle="A calm, premium way to plan the weekly shop."
      >
        <div className="about">
          <p>
            Shop keeps a single, beautiful list for your household. Your list, preferences and orders
            are stored on the Shop server against an anonymous device key, so there is no account,
            no password and no sign-up — open it and start adding items.
          </p>
          <ul className="about__list">
            <li>
              <Icon name="check" size={14} strokeWidth={2.4} /> Live product catalog served by the API
            </li>
            <li>
              <Icon name="check" size={14} strokeWidth={2.4} /> Real checkout with delivery windows
            </li>
            <li>
              <Icon name="check" size={14} strokeWidth={2.4} /> Offline copy of your list and orders
            </li>
          </ul>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setAboutOpen(false)
              showToast('Thanks for using Shop')
            }}
          >
            Lovely, thanks
          </button>
        </div>
      </Sheet>
    </section>
  )
}
