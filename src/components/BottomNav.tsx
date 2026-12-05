import { Icon, type GlyphName } from './Icon'

export type Tab = 'home' | 'explore' | 'notifications' | 'profile'

const TABS: { id: Tab; label: string; icon: GlyphName }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'explore', label: 'Explore', icon: 'explore' },
  { id: 'notifications', label: 'Alerts', icon: 'bell' },
  { id: 'profile', label: 'Profile', icon: 'user' },
]

type Props = {
  active: Tab
  onChange: (tab: Tab) => void
  unread: number
}

export function BottomNav({ active, onChange, unread }: Props) {
  return (
    <nav className="nav" aria-label="Primary">
      <div className="nav__inner">
        {TABS.map((tab) => {
          const isActive = tab.id === active
          return (
            <button
              key={tab.id}
              type="button"
              className={`nav__item${isActive ? ' is-active' : ''}`}
              onClick={() => onChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="nav__pill" aria-hidden="true" />
              <span className="nav__icon">
                <Icon name={tab.icon} size={21} strokeWidth={isActive ? 1.95 : 1.7} />
                {tab.id === 'notifications' && unread > 0 && (
                  <span className="nav__badge">{unread}</span>
                )}
              </span>
              <span className="nav__label">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
