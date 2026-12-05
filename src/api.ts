import type { AppNotification, Category, IconName, Product, Tint } from './data'

/** A row in the household list, exactly as the server stores it. */
export type ServerItem = {
  id: string
  productId: string | null
  name: string
  quantity: string
  price: number
  category: Exclude<Category, 'All'>
  icon: IconName
  tint: Tint
  qty: number
  checked: boolean
  custom: boolean
}

export type OrderLine = {
  name: string
  quantity: string
  price: number
  qty: number
}

export type Order = {
  id: string
  code: string
  status: 'confirmed' | 'packing' | 'delivering' | 'delivered' | string
  total: number
  itemCount: number
  address: string
  slot: string
  createdAt: string
  items: OrderLine[]
}

export type Settings = {
  theme: 'light' | 'dark'
  budget: number
  notificationsOn: boolean
  address: string
}

export type ServerState = {
  items: ServerItem[]
  total: number
  settings: Settings
  notifications: AppNotification[]
  orders: Order[]
  meta: { deviceId: string; createdAt: string; updatedAt: string }
}

export type BootstrapResponse = {
  ok: boolean
  products: Product[]
  categories: Category[]
  deliverySlots: string[]
  state: ServerState
}

export type StateResponse = {
  ok: boolean
  state: ServerState
  removed?: boolean
}

export type CheckoutResponse = {
  ok: boolean
  order: Order
  state: ServerState
}

export type RestoreResponse = {
  ok: boolean
  restored: boolean
  state: ServerState
}

export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

const DEVICE_KEY = 'shop.device.v1'
const DEVICE_RE = /^[A-Za-z0-9_-]{8,64}$/
let memoryDeviceId: string | null = null

function createId(): string {
  const uuid =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  return uuid.replace(/-/g, '').slice(0, 32)
}

/** Anonymous, account-free device identity persisted on this device. */
export function deviceId(): string {
  if (memoryDeviceId) return memoryDeviceId
  try {
    const saved = localStorage.getItem(DEVICE_KEY)
    if (saved && DEVICE_RE.test(saved)) {
      memoryDeviceId = saved
      return saved
    }
    const created = createId()
    localStorage.setItem(DEVICE_KEY, created)
    memoryDeviceId = created
    return created
  } catch {
    memoryDeviceId = createId()
    return memoryDeviceId
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        'content-type': 'application/json',
        'x-device-id': deviceId(),
        ...(init.headers ?? {}),
      },
    })
  } catch {
    throw new ApiError(0, 'offline', 'Cannot reach the Shop server.')
  }

  const text = await response.text()
  let payload: unknown = null
  try {
    payload = text ? JSON.parse(text) : null
  } catch {
    payload = null
  }

  if (!response.ok) {
    const body = (payload ?? {}) as { error?: string; message?: string }
    throw new ApiError(
      response.status,
      body.error ?? 'request-failed',
      body.message ?? `Request failed (${response.status})`,
    )
  }

  return payload as T
}

export const api = {
  bootstrap: () => request<BootstrapResponse>('/api/bootstrap'),
  state: () => request<{ ok: boolean; state: ServerState }>('/api/state'),
  addItem: (productId: string, qty = 1) =>
    request<StateResponse>('/api/items', {
      method: 'POST',
      body: JSON.stringify({ productId, qty }),
    }),
  addCustomItem: (custom: {
    name: string
    quantity: string
    price: number
    category: Exclude<Category, 'All'>
  }) =>
    request<StateResponse>('/api/items', {
      method: 'POST',
      body: JSON.stringify({ custom }),
    }),
  patchItem: (id: string, patch: { qty?: number; checked?: boolean }) =>
    request<StateResponse>(`/api/items/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteItem: (id: string) =>
    request<StateResponse>(`/api/items/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  checkAll: (checked: boolean) =>
    request<StateResponse>('/api/items/check-all', {
      method: 'POST',
      body: JSON.stringify({ checked }),
    }),
  checkout: (address: string, slot: string) =>
    request<CheckoutResponse>('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ address, slot }),
    }),
  readNotification: (id: string) =>
    request<StateResponse>(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }),
  readAllNotifications: () =>
    request<StateResponse>('/api/notifications/read-all', { method: 'POST' }),
  updateSettings: (patch: Partial<Settings>) =>
    request<StateResponse>('/api/settings', { method: 'PATCH', body: JSON.stringify(patch) }),
  reset: () => request<StateResponse>('/api/reset', { method: 'POST' }),
  restore: (payload: { items: ServerItem[]; settings?: Settings }) =>
    request<RestoreResponse>('/api/restore', { method: 'POST', body: JSON.stringify(payload) }),
}
