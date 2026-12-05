import { useMemo, useState } from 'react'
import { Icon, type GlyphName } from '../components/Icon'
import { useStore } from '../store'
import type { NotificationKind } from '../data'

const KIND_META: Record<NotificationKind, { icon: GlyphName; tint: string }> = {
  reminder: { icon: 'bell', tint: 'violet' },
  offer: { icon: 'tag', tint: 'amber' },
  delivery: { icon: 'truck', tint: 'sky' },
  list: { icon: 'bag', tint: 'emerald' },
  system: { icon: 'sparkle', tint: 'rose' },
}

type Filter = 'all' | 'unread'

export function NotificationsScreen() {
  const { notifications, unreadCount, markRead, markAllRead } = useStore()
  const [filter, setFilter] = useState<Filter>('all')

  const visible = useMemo(
    () => (filter === 'unread' ? notifications.filter((item) => item.unread) : notifications),
    [filter, notifications],
  )

  const groups = useMemo(() => {
    const order = ['Today', 'Earlier'] as const
    return order
      .map((label) => ({ label, items: visible.filter((item) => item.group === label) }))
      .filter((group) => group.items.length > 0)
  }, [visible])

  return (
    <section className="screen">
      <header className="topbar">
        <div>
          <p className="eyebrow">Updates</p>
          <h1 className="screen-title">Notifications</h1>
        </div>
        <button
          type="button"
          className="text-btn"
          onClick={markAllRead}
          disabled={unreadCount === 0}
        >
          Mark all read
        </button>
      </header>

      <div className="segmented" role="tablist" aria-label="Filter notifications">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          className={filter === 'all' ? 'is-active' : ''}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'unread'}
          className={filter === 'unread' ? 'is-active' : ''}
          onClick={() => setFilter('unread')}
        >
          Unread{unreadCount > 0 ? ` · ${unreadCount}` : ''}
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="empty">
          <span className="empty__icon">
            <Icon name="bell" size={24} />
          </span>
          <h3>You&apos;re all caught up</h3>
          <p>No unread updates right now. We&apos;ll let you know when something changes.</p>
          <button
            type="button"
            className="btn-primary btn-primary--inline"
            onClick={() => setFilter('all')}
          >
            View all updates
          </button>
        </div>
      ) : (
        groups.map((group) => (
          <div key={group.label}>
            <p className="group-title">{group.label}</p>
            <ul className="notif-list">
              {group.items.map((item, index) => {
                const meta = KIND_META[item.kind]
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`notif${item.unread ? ' is-unread' : ''}`}
                      onClick={() => markRead(item.id)}
                      aria-label={`${item.title}. ${item.unread ? 'Unread. ' : ''}${item.body}`}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <span className={`tile tile--${meta.tint}`} aria-hidden="true">
                        <Icon name={meta.icon} size={19} />
                      </span>
                      <span className="notif__body">
                        <span className="notif__top">
                          <span className="notif__title">{item.title}</span>
                          {item.unread && <span className="notif__dot" aria-hidden="true" />}
                        </span>
                        <span className="notif__text">{item.body}</span>
                        <span className="notif__time">
                          <Icon name="clock" size={12} /> {item.time}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))
      )}

      <p className="fineprint">
        <Icon name="sliders" size={13} /> Tune alerts any time in your profile.
      </p>
    </section>
  )
}
