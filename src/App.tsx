import { useState } from 'react'
import { StoreProvider, useStore } from './store'
import { BottomNav, type Tab } from './components/BottomNav'
import { AddItemSheet } from './components/AddItemSheet'
import { CheckoutSheet } from './components/CheckoutSheet'
import { HomeScreen } from './screens/Home'
import { ExploreScreen } from './screens/Explore'
import { NotificationsScreen } from './screens/Notifications'
import { ProfileScreen } from './screens/Profile'

function Shell() {
  const [tab, setTab] = useState<Tab>('home')
  const [addOpen, setAddOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const { unreadCount, toast, status, refresh } = useStore()

  return (
    <div className="app">
      <div className="aura" aria-hidden="true" />
      {status === 'offline' && (
        <div className="offline-bar" role="status">
          <span>Offline — showing your saved copy</span>
          <button type="button" onClick={refresh}>
            Retry
          </button>
        </div>
      )}
      <main className="app__main" key={tab}>
        {tab === 'home' && (
          <HomeScreen
            onNavigate={setTab}
            onAddItem={() => setAddOpen(true)}
            onCheckout={() => setCheckoutOpen(true)}
          />
        )}
        {tab === 'explore' && <ExploreScreen onNavigate={setTab} />}
        {tab === 'notifications' && <NotificationsScreen />}
        {tab === 'profile' && <ProfileScreen />}
      </main>
      <BottomNav active={tab} onChange={setTab} unread={unreadCount} />
      <AddItemSheet open={addOpen} onClose={() => setAddOpen(false)} />
      <CheckoutSheet open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
      <div className={`toast${toast ? ' is-on' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
