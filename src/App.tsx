import { useState } from 'react'
import { StoreProvider, useStore } from './store'
import { BottomNav, type Tab } from './components/BottomNav'
import { AddItemSheet } from './components/AddItemSheet'
import { HomeScreen } from './screens/Home'
import { ExploreScreen } from './screens/Explore'
import { NotificationsScreen } from './screens/Notifications'
import { ProfileScreen } from './screens/Profile'

function Shell() {
  const [tab, setTab] = useState<Tab>('home')
  const [addOpen, setAddOpen] = useState(false)
  const { unreadCount, toast } = useStore()

  return (
    <div className="app">
      <div className="aura" aria-hidden="true" />
      <main className="app__main" key={tab}>
        {tab === 'home' && <HomeScreen onNavigate={setTab} onAddItem={() => setAddOpen(true)} />}
        {tab === 'explore' && <ExploreScreen onNavigate={setTab} />}
        {tab === 'notifications' && <NotificationsScreen />}
        {tab === 'profile' && <ProfileScreen />}
      </main>
      <BottomNav active={tab} onChange={setTab} unread={unreadCount} />
      <AddItemSheet open={addOpen} onClose={() => setAddOpen(false)} />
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
