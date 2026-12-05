import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  api,
  ApiError,
  type Order,
  type ServerItem,
  type ServerState,
} from './api'
import {
  PRODUCTS as FALLBACK_PRODUCTS,
  STARTER_NOTIFICATIONS,
  WEEKLY_BUDGET,
  type AppNotification,
  type Category,
  type Product,
} from './data'

export type Theme = 'light' | 'dark'
export type ListEntry = ServerItem
export type { Order }

const CACHE_KEY = 'shop.cache.v2'

const FALLBACK_SLOTS = [
  'Today · 5:00 – 7:00 PM',
  'Today · 7:00 – 9:00 PM',
  'Tomorrow · 9:00 – 11:00 AM',
  'Tomorrow · 4:00 – 6:00 PM',
]

type Cache = { products: Product[]; slots: string[]; state: ServerState }

const fallbackState = (): ServerState => ({
  items: [],
  total: 0,
  settings: {
    theme: 'light',
    budget: WEEKLY_BUDGET,
    notificationsOn: true,
    address: 'Hodan District, Mogadishu',
  },
  notifications: STARTER_NOTIFICATIONS.map((notification) => ({ ...notification })),
  orders: [],
  meta: { deviceId: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
})

function readCache(): Cache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Cache>
    if (!parsed.state || !Array.isArray(parsed.state.items)) return null
    return {
      products: Array.isArray(parsed.products) ? parsed.products : FALLBACK_PRODUCTS,
      slots: Array.isArray(parsed.slots) ? parsed.slots : FALLBACK_SLOTS,
      state: { ...fallbackState(), ...parsed.state },
    }
  } catch {
    return null
  }
}

function writeCache(cache: Cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    /* storage can be unavailable (private mode) — the server still has the data */
  }
}

const withTotal = (state: ServerState): ServerState => ({
  ...state,
  total: Math.round(state.items.reduce((sum, item) => sum + item.price * item.qty, 0) * 100) / 100,
})

type Status = 'loading' | 'online' | 'offline'

type Store = {
  status: Status
  refresh: () => void
  products: Product[]
  slots: string[]
  entries: ListEntry[]
  quantities: Record<string, number>
  quantityOf: (productId: string) => number
  addProduct: (productId: string) => void
  decrementProduct: (productId: string) => void
  checked: Record<string, boolean>
  toggleChecked: (itemId: string) => void
  checkAll: () => void
  addCustomItem: (input: {
    name: string
    quantity: string
    price: number
    category: Exclude<Category, 'All'>
  }) => void
  removeCustomItem: (itemId: string) => void
  total: number
  budget: number
  adjustBudget: (delta: number) => void
  completedCount: number
  theme: Theme
  toggleTheme: () => void
  notifications: AppNotification[]
  unreadCount: number
  markRead: (id: string) => void
  markAllRead: () => void
  notificationsOn: boolean
  toggleNotifications: () => void
  orders: Order[]
  lastOrder: Order | null
  clearLastOrder: () => void
  address: string
  placing: boolean
  checkout: (address: string, slot: string) => Promise<Order | null>
  toast: string | null
  showToast: (message: string) => void
  resetApp: () => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const cached = useRef<Cache | null>(readCache())
  const [state, setState] = useState<ServerState>(() => cached.current?.state ?? fallbackState())
  const [products, setProducts] = useState<Product[]>(
    () => cached.current?.products ?? FALLBACK_PRODUCTS,
  )
  const [slots, setSlots] = useState<string[]>(() => cached.current?.slots ?? FALLBACK_SLOTS)
  const [status, setStatus] = useState<Status>('loading')
  const [placing, setPlacing] = useState(false)
  const [lastOrder, setLastOrder] = useState<Order | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const stateRef = useRef(state)
  stateRef.current = state
  const toastTimer = useRef<number | null>(null)

  const showToast = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2400)
  }, [])

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    },
    [],
  )

  // Mirror every server snapshot into local storage so the app opens instantly
  // and can recover its list if the server record is ever lost.
  useEffect(() => {
    writeCache({ products, slots, state })
  }, [products, slots, state])

  useEffect(() => {
    document.documentElement.dataset.theme = state.settings.theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', state.settings.theme === 'dark' ? '#0A0C16' : '#F4F5FA')
  }, [state.settings.theme])

  const load = useCallback(async () => {
    try {
      const response = await api.bootstrap()
      setProducts(response.products)
      setSlots(response.deliverySlots)
      let next = response.state
      const snapshot = cached.current
      if (
        next.items.length === 0 &&
        next.orders.length === 0 &&
        snapshot &&
        snapshot.state.items.length > 0
      ) {
        const restored = await api.restore({
          items: snapshot.state.items,
          settings: snapshot.state.settings,
        })
        if (restored.restored) {
          next = restored.state
          showToast('Your list was restored on the server')
        }
      }
      setState(next)
      setStatus('online')
    } catch {
      setStatus('offline')
    }
  }, [showToast])

  useEffect(() => {
    void load()
  }, [load])

  const commit = useCallback(
    async (
      request: () => Promise<{ state: ServerState }>,
      optimistic?: (previous: ServerState) => ServerState,
      successMessage?: string,
    ): Promise<boolean> => {
      const previous = stateRef.current
      if (optimistic) setState(withTotal(optimistic(previous)))
      try {
        const response = await request()
        setState(response.state)
        setStatus('online')
        if (successMessage) showToast(successMessage)
        return true
      } catch (error) {
        setState(previous)
        const offline = error instanceof ApiError && error.status === 0
        setStatus(offline ? 'offline' : 'online')
        showToast(
          offline ? 'Offline — that change was not saved' : (error as Error).message,
        )
        return false
      }
    },
    [showToast],
  )

  const addProduct = useCallback(
    (productId: string) => {
      void commit(
        () => api.addItem(productId),
        (previous) => {
          const existing = previous.items.find((item) => item.productId === productId)
          if (!existing) return previous
          return {
            ...previous,
            items: previous.items.map((item) =>
              item.productId === productId ? { ...item, qty: item.qty + 1 } : item,
            ),
          }
        },
      )
    },
    [commit],
  )

  const decrementProduct = useCallback(
    (productId: string) => {
      const existing = stateRef.current.items.find((item) => item.productId === productId)
      if (!existing) return
      void commit(
        () =>
          existing.qty <= 1
            ? api.deleteItem(existing.id)
            : api.patchItem(existing.id, { qty: existing.qty - 1 }),
        (previous) => ({
          ...previous,
          items:
            existing.qty <= 1
              ? previous.items.filter((item) => item.id !== existing.id)
              : previous.items.map((item) =>
                  item.id === existing.id ? { ...item, qty: item.qty - 1 } : item,
                ),
        }),
      )
    },
    [commit],
  )

  const toggleChecked = useCallback(
    (itemId: string) => {
      const item = stateRef.current.items.find((entry) => entry.id === itemId)
      if (!item) return
      void commit(
        () => api.patchItem(itemId, { checked: !item.checked }),
        (previous) => ({
          ...previous,
          items: previous.items.map((entry) =>
            entry.id === itemId ? { ...entry, checked: !entry.checked } : entry,
          ),
        }),
      )
    },
    [commit],
  )

  const checkAll = useCallback(() => {
    const items = stateRef.current.items
    const allOn = items.length > 0 && items.every((item) => item.checked)
    void commit(
      () => api.checkAll(!allOn),
      (previous) => ({
        ...previous,
        items: previous.items.map((item) => ({ ...item, checked: !allOn })),
      }),
    )
  }, [commit])

  const addCustomItem = useCallback<Store['addCustomItem']>(
    (input) => {
      void commit(() => api.addCustomItem(input), undefined, `${input.name.trim()} added`)
    },
    [commit],
  )

  const removeCustomItem = useCallback(
    (itemId: string) => {
      void commit(() => api.deleteItem(itemId), (previous) => ({
        ...previous,
        items: previous.items.filter((item) => item.id !== itemId),
      }))
    },
    [commit],
  )

  const markRead = useCallback(
    (id: string) => {
      void commit(
        () => api.readNotification(id),
        (previous) => ({
          ...previous,
          notifications: previous.notifications.map((notification) =>
            notification.id === id ? { ...notification, unread: false } : notification,
          ),
        }),
      )
    },
    [commit],
  )

  const markAllRead = useCallback(() => {
    void commit(
      () => api.readAllNotifications(),
      (previous) => ({
        ...previous,
        notifications: previous.notifications.map((notification) => ({
          ...notification,
          unread: false,
        })),
      }),
    )
  }, [commit])

  const toggleTheme = useCallback(() => {
    const next: Theme = stateRef.current.settings.theme === 'dark' ? 'light' : 'dark'
    void commit(
      () => api.updateSettings({ theme: next }),
      (previous) => ({ ...previous, settings: { ...previous.settings, theme: next } }),
    )
  }, [commit])

  const toggleNotifications = useCallback(() => {
    const next = !stateRef.current.settings.notificationsOn
    void commit(
      () => api.updateSettings({ notificationsOn: next }),
      (previous) => ({
        ...previous,
        settings: { ...previous.settings, notificationsOn: next },
      }),
    )
  }, [commit])

  const adjustBudget = useCallback(
    (delta: number) => {
      const next = Math.max(20, stateRef.current.settings.budget + delta)
      void commit(
        () => api.updateSettings({ budget: next }),
        (previous) => ({ ...previous, settings: { ...previous.settings, budget: next } }),
      )
    },
    [commit],
  )

  const resetApp = useCallback(() => {
    void commit(() => api.reset(), undefined, 'App data reset')
    setLastOrder(null)
  }, [commit])

  const checkout = useCallback(
    async (address: string, slot: string): Promise<Order | null> => {
      setPlacing(true)
      try {
        const response = await api.checkout(address, slot)
        setState(response.state)
        setLastOrder(response.order)
        setStatus('online')
        return response.order
      } catch (error) {
        const offline = error instanceof ApiError && error.status === 0
        setStatus(offline ? 'offline' : 'online')
        showToast(offline ? 'Offline — order not placed' : (error as Error).message)
        return null
      } finally {
        setPlacing(false)
      }
    },
    [showToast],
  )

  const entries = state.items
  const checked = useMemo(() => {
    const map: Record<string, boolean> = {}
    state.items.forEach((item) => {
      map[item.id] = item.checked
    })
    return map
  }, [state.items])

  const quantities = useMemo(() => {
    const map: Record<string, number> = {}
    state.items.forEach((item) => {
      if (item.productId) map[item.productId] = item.qty
    })
    return map
  }, [state.items])

  const completedCount = useMemo(
    () => state.items.filter((item) => item.checked).length,
    [state.items],
  )
  const unreadCount = useMemo(
    () => state.notifications.filter((notification) => notification.unread).length,
    [state.notifications],
  )

  const value: Store = {
    status,
    refresh: () => void load(),
    products,
    slots,
    entries,
    quantities,
    quantityOf: (productId: string) => quantities[productId] ?? 0,
    addProduct,
    decrementProduct,
    checked,
    toggleChecked,
    checkAll,
    addCustomItem,
    removeCustomItem,
    total: state.total,
    budget: state.settings.budget,
    adjustBudget,
    completedCount,
    theme: state.settings.theme,
    toggleTheme,
    notifications: state.notifications,
    unreadCount,
    markRead,
    markAllRead,
    notificationsOn: state.settings.notificationsOn,
    toggleNotifications,
    orders: state.orders,
    lastOrder,
    clearLastOrder: () => setLastOrder(null),
    address: state.settings.address,
    placing,
    checkout,
    toast,
    showToast,
    resetApp,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
