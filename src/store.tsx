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
  PRODUCTS,
  STARTER_IDS,
  STARTER_NOTIFICATIONS,
  WEEKLY_BUDGET,
  type AppNotification,
  type Category,
  type IconName,
  type Product,
  type Tint,
} from './data'

export type Theme = 'light' | 'dark'

export type CustomItem = {
  id: string
  name: string
  quantity: string
  price: number
  category: Exclude<Category, 'All'>
  icon: IconName
  tint: Tint
  custom: true
}

export type ListEntry = Product & { qty: number; custom?: boolean }

type Persisted = {
  theme: Theme
  quantities: Record<string, number>
  custom: CustomItem[]
  checked: Record<string, boolean>
  notifications: AppNotification[]
  budget: number
  notificationsOn: boolean
}

const STORAGE_KEY = 'shop.app.v1'

const starterQuantities = (): Record<string, number> =>
  STARTER_IDS.reduce<Record<string, number>>((acc, id) => {
    acc[id] = 1
    return acc
  }, {})

const defaults = (): Persisted => ({
  theme: 'light',
  quantities: starterQuantities(),
  custom: [],
  checked: {},
  notifications: STARTER_NOTIFICATIONS.map((n) => ({ ...n })),
  budget: WEEKLY_BUDGET,
  notificationsOn: true,
})

function loadState(): Persisted {
  const base = defaults()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const saved = JSON.parse(raw) as Partial<Persisted>
    return {
      theme: saved.theme === 'dark' ? 'dark' : 'light',
      quantities:
        saved.quantities && typeof saved.quantities === 'object'
          ? saved.quantities
          : base.quantities,
      custom: Array.isArray(saved.custom) ? saved.custom : base.custom,
      checked: saved.checked && typeof saved.checked === 'object' ? saved.checked : base.checked,
      notifications: Array.isArray(saved.notifications) ? saved.notifications : base.notifications,
      budget: typeof saved.budget === 'number' ? saved.budget : base.budget,
      notificationsOn:
        typeof saved.notificationsOn === 'boolean' ? saved.notificationsOn : base.notificationsOn,
    }
  } catch {
    return base
  }
}

type Store = {
  theme: Theme
  toggleTheme: () => void
  entries: ListEntry[]
  quantities: Record<string, number>
  addProduct: (id: string) => void
  decrementProduct: (id: string) => void
  quantityOf: (id: string) => number
  checked: Record<string, boolean>
  toggleChecked: (id: string) => void
  checkAll: () => void
  addCustomItem: (input: { name: string; quantity: string; price: number; category: Exclude<Category, 'All'> }) => void
  removeCustomItem: (id: string) => void
  total: number
  budget: number
  adjustBudget: (delta: number) => void
  completedCount: number
  notifications: AppNotification[]
  unreadCount: number
  markRead: (id: string) => void
  markAllRead: () => void
  notificationsOn: boolean
  toggleNotifications: () => void
  toast: string | null
  showToast: (message: string) => void
  resetApp: () => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(() => loadState())
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#0A0C16' : '#F4F5FA')
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage can be unavailable in private mode — the app still works */
    }
  }, [state])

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

  const addProduct = useCallback((id: string) => {
    setState((s) => ({ ...s, quantities: { ...s.quantities, [id]: (s.quantities[id] ?? 0) + 1 } }))
  }, [])

  const decrementProduct = useCallback((id: string) => {
    setState((s) => {
      const next = { ...s.quantities }
      const qty = (next[id] ?? 0) - 1
      if (qty <= 0) delete next[id]
      else next[id] = qty
      return { ...s, quantities: next }
    })
  }, [])

  const addCustomItem = useCallback<Store['addCustomItem']>(
    (input) => {
      const item: CustomItem = {
        id: `custom-${Date.now()}`,
        name: input.name.trim(),
        quantity: input.quantity.trim() || '1 xabo',
        price: Math.max(0, Number(input.price) || 0),
        category: input.category,
        icon: 'bag',
        tint: 'slate',
        custom: true,
      }
      setState((s) => ({
        ...s,
        custom: [item, ...s.custom],
        checked: { ...s.checked, [item.id]: false },
      }))
    },
    [],
  )

  const removeCustomItem = useCallback((id: string) => {
    setState((s) => {
      const checked = { ...s.checked }
      delete checked[id]
      return { ...s, custom: s.custom.filter((item) => item.id !== id), checked }
    })
  }, [])

  const entries = useMemo<ListEntry[]>(() => {
    const products: ListEntry[] = PRODUCTS.filter((p) => (state.quantities[p.id] ?? 0) > 0).map(
      (p) => ({
        ...p,
        qty: state.quantities[p.id] ?? 0,
      }),
    )
    const custom: ListEntry[] = state.custom.map((item) => ({ ...item, qty: 1 }))
    return [...custom, ...products]
  }, [state.custom, state.quantities])

  const total = useMemo(
    () => entries.reduce((sum, entry) => sum + entry.price * entry.qty, 0),
    [entries],
  )

  const completedCount = useMemo(
    () => entries.filter((entry) => state.checked[entry.id]).length,
    [entries, state.checked],
  )

  const toggleChecked = useCallback((id: string) => {
    setState((s) => ({ ...s, checked: { ...s.checked, [id]: !s.checked[id] } }))
  }, [])

  const checkAll = useCallback(() => {
    setState((s) => {
      const allOn = entries.length > 0 && entries.every((entry) => s.checked[entry.id])
      const checked: Record<string, boolean> = {}
      entries.forEach((entry) => {
        checked[entry.id] = !allOn
      })
      return { ...s, checked }
    })
  }, [entries])

  const markRead = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }))
  }, [])

  const markAllRead = useCallback(() => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, unread: false })),
    }))
  }, [])

  const toggleTheme = useCallback(() => {
    setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))
  }, [])

  const toggleNotifications = useCallback(() => {
    setState((s) => ({ ...s, notificationsOn: !s.notificationsOn }))
  }, [])

  const adjustBudget = useCallback((delta: number) => {
    setState((s) => ({ ...s, budget: Math.max(20, s.budget + delta) }))
  }, [])

  const resetApp = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
    setState(defaults())
    showToast('App data reset')
  }, [showToast])

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => n.unread).length,
    [state.notifications],
  )

  const value: Store = {
    theme: state.theme,
    toggleTheme,
    entries,
    quantities: state.quantities,
    addProduct,
    decrementProduct,
    quantityOf: (id: string) => state.quantities[id] ?? 0,
    checked: state.checked,
    toggleChecked,
    checkAll,
    addCustomItem,
    removeCustomItem,
    total,
    budget: state.budget,
    adjustBudget,
    completedCount,
    notifications: state.notifications,
    unreadCount,
    markRead,
    markAllRead,
    notificationsOn: state.notificationsOn,
    toggleNotifications,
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
