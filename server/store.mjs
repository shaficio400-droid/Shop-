/**
 * Durable server-side data store for Shop.
 *
 * Every device (no accounts — the client sends an anonymous device id) owns a
 * record with its list, settings, notifications and real orders. Records live
 * in a JSON document on disk and are written atomically (temp file + rename)
 * after each mutation, so the data survives restarts of the server process.
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import {
  CATALOG,
  CATALOG_BY_ID,
  CATEGORIES,
  DEFAULT_ADDRESS,
  DEFAULT_BUDGET,
  DELIVERY_SLOTS,
  STARTER_IDS,
  STARTER_NOTIFICATIONS,
} from './catalog.mjs'

const DATA_DIR = process.env.SHOP_DATA_DIR || join(process.cwd(), 'data')
const DB_FILE = join(DATA_DIR, 'shop.json')
const MAX_DEVICES = 5000

const EMPTY_DB = { version: 1, devices: {} }

let db = structuredClone(EMPTY_DB)
let writeChain = Promise.resolve()
let loaded = false

export async function loadStore() {
  if (loaded) return
  loaded = true
  try {
    const raw = await readFile(DB_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && parsed.devices && typeof parsed.devices === 'object') {
      db = { version: 1, devices: parsed.devices }
    }
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.warn('[shop] could not read data file, starting fresh:', error.message)
    }
  }
}

function persist() {
  const snapshot = JSON.stringify(db)
  writeChain = writeChain
    .then(async () => {
      await mkdir(dirname(DB_FILE), { recursive: true })
      const tmp = `${DB_FILE}.${process.pid}.tmp`
      await writeFile(tmp, snapshot, 'utf8')
      await rename(tmp, DB_FILE)
    })
    .catch((error) => {
      console.error('[shop] failed to persist data:', error.message)
    })
  return writeChain
}

export const storageInfo = () => ({
  driver: 'json-document-store',
  file: DB_FILE,
  devices: Object.keys(db.devices).length,
  products: CATALOG.length,
})

/* ------------------------------------------------------------------ helpers */

const cleanText = (value, max) =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : ''

const cleanPrice = (value) => {
  const number = Number(value)
  if (!Number.isFinite(number) || number < 0) return 0
  return Math.round(Math.min(number, 9999) * 100) / 100
}

const cleanQty = (value) => {
  const number = Math.floor(Number(value))
  if (!Number.isFinite(number)) return 1
  return Math.min(Math.max(number, 1), 99)
}

const isCategory = (value) => CATEGORIES.includes(value) && value !== 'All'

const orderCode = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return `SH-${code}`
}

const nowIso = () => new Date().toISOString()

/**
 * A device that has never been used still holds the untouched starter list.
 * Restoring a client-side copy is only safe in that state, so a real user list
 * or order history is never overwritten.
 */
const isPristine = (device) =>
  device.orders.length === 0 &&
  device.items.length === STARTER_IDS.length &&
  device.items.every(
    (item, index) =>
      item.productId === STARTER_IDS[index] && item.qty === 1 && !item.checked && !item.custom,
  )

const itemFromProduct = (productId, qty = 1) => {
  const product = CATALOG_BY_ID.get(productId)
  if (!product) return null
  return {
    id: randomUUID(),
    productId: product.id,
    name: product.name,
    quantity: product.quantity,
    price: product.price,
    category: product.category,
    icon: product.icon,
    tint: product.tint,
    qty: cleanQty(qty),
    checked: false,
    custom: false,
    addedAt: nowIso(),
  }
}

function freshDevice(id) {
  return {
    id,
    createdAt: nowIso(),
    settings: {
      theme: 'light',
      budget: DEFAULT_BUDGET,
      notificationsOn: true,
      address: DEFAULT_ADDRESS,
    },
    items: STARTER_IDS.map((productId) => itemFromProduct(productId)).filter(Boolean),
    notifications: STARTER_NOTIFICATIONS.map((notification) => ({
      ...notification,
      createdAt: nowIso(),
    })),
    orders: [],
  }
}

function ensureDevice(id) {
  let device = db.devices[id]
  if (!device) {
    if (Object.keys(db.devices).length >= MAX_DEVICES) {
      const oldest = Object.entries(db.devices).sort((a, b) =>
        String(a[1].createdAt).localeCompare(String(b[1].createdAt)),
      )[0]
      if (oldest) delete db.devices[oldest[0]]
    }
    device = freshDevice(id)
    db.devices[id] = device
  }
  // Forward-compatible defaults for records written by an older build.
  device.items ??= []
  device.orders ??= []
  device.notifications ??= []
  device.settings = {
    theme: device.settings?.theme === 'dark' ? 'dark' : 'light',
    budget: cleanPrice(device.settings?.budget) || DEFAULT_BUDGET,
    notificationsOn: device.settings?.notificationsOn !== false,
    address: cleanText(device.settings?.address, 120) || DEFAULT_ADDRESS,
  }
  return device
}

export const getDevice = (deviceId) => ensureDevice(deviceId)

/* ------------------------------------------------------------- public shape */

const publicItem = (item) => ({
  id: item.id,
  productId: item.productId ?? null,
  name: item.name,
  quantity: item.quantity,
  price: item.price,
  category: item.category,
  icon: item.icon,
  tint: item.tint,
  qty: item.qty,
  checked: Boolean(item.checked),
  custom: Boolean(item.custom),
})

const publicOrder = (order) => ({
  id: order.id,
  code: order.code,
  status: order.status,
  total: order.total,
  itemCount: order.itemCount,
  address: order.address,
  slot: order.slot,
  createdAt: order.createdAt,
  items: order.items,
})

export function snapshot(deviceId) {
  const device = ensureDevice(deviceId)
  const items = device.items.map(publicItem)
  const total = Math.round(items.reduce((sum, item) => sum + item.price * item.qty, 0) * 100) / 100
  return {
    items,
    total,
    settings: { ...device.settings },
    notifications: device.notifications
      .slice()
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .map((notification) => ({
        id: notification.id,
        kind: notification.kind,
        title: notification.title,
        body: notification.body,
        time: notification.time,
        group: notification.group,
        unread: Boolean(notification.unread),
      })),
    orders: device.orders
      .slice()
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .map(publicOrder),
    meta: {
      deviceId,
      createdAt: device.createdAt,
      updatedAt: nowIso(),
    },
  }
}

export const bootstrapPayload = (deviceId) => ({
  products: CATALOG,
  categories: CATEGORIES,
  deliverySlots: DELIVERY_SLOTS,
  state: snapshot(deviceId),
})

/* ----------------------------------------------------------------- mutations */

export async function addCatalogItem(deviceId, productId, qty = 1) {
  const device = ensureDevice(deviceId)
  const existing = device.items.find((item) => item.productId === productId)
  if (existing) {
    existing.qty = cleanQty(existing.qty + cleanQty(qty))
  } else {
    const item = itemFromProduct(productId, qty)
    if (!item) return { error: 'unknown-product' }
    device.items.unshift(item)
  }
  await persist()
  return { state: snapshot(deviceId) }
}

export async function addCustomItem(deviceId, input = {}) {
  const name = cleanText(input.name, 60)
  if (!name) return { error: 'name-required' }
  const category = isCategory(input.category) ? input.category : 'Pantry'
  const device = ensureDevice(deviceId)
  device.items.unshift({
    id: randomUUID(),
    productId: null,
    name,
    quantity: cleanText(input.quantity, 30) || '1 xabo',
    price: cleanPrice(input.price),
    category,
    icon: 'bag',
    tint: 'slate',
    qty: cleanQty(input.qty ?? 1),
    checked: false,
    custom: true,
    addedAt: nowIso(),
  })
  await persist()
  return { state: snapshot(deviceId) }
}

export async function updateItem(deviceId, itemId, patch = {}) {
  const device = ensureDevice(deviceId)
  const item = device.items.find((entry) => entry.id === itemId)
  if (!item) return { error: 'not-found' }
  if (typeof patch.checked === 'boolean') item.checked = patch.checked
  if (patch.qty !== undefined) {
    const qty = Math.floor(Number(patch.qty))
    if (!Number.isFinite(qty) || qty <= 0) {
      device.items = device.items.filter((entry) => entry.id !== itemId)
      await persist()
      return { state: snapshot(deviceId), removed: true }
    }
    item.qty = cleanQty(qty)
  }
  await persist()
  return { state: snapshot(deviceId) }
}

export async function removeItem(deviceId, itemId) {
  const device = ensureDevice(deviceId)
  const before = device.items.length
  device.items = device.items.filter((entry) => entry.id !== itemId)
  if (device.items.length === before) return { error: 'not-found' }
  await persist()
  return { state: snapshot(deviceId) }
}

export async function setAllChecked(deviceId, checked) {
  const device = ensureDevice(deviceId)
  device.items = device.items.map((item) => ({ ...item, checked: Boolean(checked) }))
  await persist()
  return { state: snapshot(deviceId) }
}

export async function createOrder(deviceId, input = {}) {
  const device = ensureDevice(deviceId)
  if (device.items.length === 0) return { error: 'empty-list' }

  const provided = typeof input.address === 'string' ? input.address : null
  const address = provided === null ? device.settings.address : cleanText(provided, 120)
  if (address.length < 5) return { error: 'address-required' }
  const slot = cleanText(input.slot, 40) || 'Today · 5:00 – 7:00 PM'

  const lines = device.items.map((item) => ({
    name: item.name,
    quantity: item.quantity,
    price: item.price,
    qty: item.qty,
  }))
  const total = Math.round(lines.reduce((sum, line) => sum + line.price * line.qty, 0) * 100) / 100
  const itemCount = lines.reduce((sum, line) => sum + line.qty, 0)

  const order = {
    id: randomUUID(),
    code: orderCode(),
    status: 'confirmed',
    total,
    itemCount,
    address,
    slot,
    createdAt: nowIso(),
    items: lines,
  }

  device.orders.unshift(order)
  device.orders = device.orders.slice(0, 25)
  device.items = []
  device.settings.address = address
  device.notifications.unshift({
    id: randomUUID(),
    kind: 'delivery',
    title: `Order ${order.code} confirmed`,
    body: `${itemCount} item${itemCount === 1 ? '' : 's'} · ${total.toFixed(2)} USD — arriving ${
      slot.includes('Tomorrow') ? 'tomorrow' : 'today'
    }. We will notify you when it is on the way.`,
    time: 'Just now',
    group: 'Today',
    unread: true,
    createdAt: nowIso(),
  })
  device.notifications = device.notifications.slice(0, 40)

  await persist()
  return { order: publicOrder(order), state: snapshot(deviceId) }
}

export async function markNotificationRead(deviceId, notificationId) {
  const device = ensureDevice(deviceId)
  const notification = device.notifications.find((entry) => entry.id === notificationId)
  if (!notification) return { error: 'not-found' }
  notification.unread = false
  await persist()
  return { state: snapshot(deviceId) }
}

export async function markAllNotificationsRead(deviceId) {
  const device = ensureDevice(deviceId)
  device.notifications = device.notifications.map((entry) => ({ ...entry, unread: false }))
  await persist()
  return { state: snapshot(deviceId) }
}

export async function updateSettings(deviceId, patch = {}) {
  const device = ensureDevice(deviceId)
  if (patch.theme === 'dark' || patch.theme === 'light') device.settings.theme = patch.theme
  if (patch.budget !== undefined) device.settings.budget = Math.max(20, cleanPrice(patch.budget))
  if (typeof patch.notificationsOn === 'boolean') {
    device.settings.notificationsOn = patch.notificationsOn
  }
  if (patch.address !== undefined) {
    device.settings.address = cleanText(patch.address, 120) || device.settings.address
  }
  await persist()
  return { state: snapshot(deviceId) }
}

export async function resetDevice(deviceId) {
  db.devices[deviceId] = freshDevice(deviceId)
  await persist()
  return { state: snapshot(deviceId) }
}

/**
 * Recover a device whose server record was lost (for example the container was
 * recreated without a persistent disk) from the snapshot the client cached.
 */
export async function restoreDevice(deviceId, input = {}) {
  const device = ensureDevice(deviceId)
  if (!isPristine(device)) {
    return { state: snapshot(deviceId), restored: false }
  }
  const items = Array.isArray(input.items) ? input.items.slice(0, 100) : []
  const restoredItems = items
    .map((item) => {
      const name = cleanText(item?.name, 60)
      if (!name) return null
      return {
        id: randomUUID(),
        productId: CATALOG_BY_ID.has(item?.productId) ? item.productId : null,
        name,
        quantity: cleanText(item?.quantity, 30) || '1 xabo',
        price: cleanPrice(item?.price),
        category: isCategory(item?.category) ? item.category : 'Pantry',
        icon: typeof item?.icon === 'string' ? item.icon : 'bag',
        tint: typeof item?.tint === 'string' ? item.tint : 'slate',
        qty: cleanQty(item?.qty ?? 1),
        checked: Boolean(item?.checked),
        custom: Boolean(item?.custom),
        addedAt: nowIso(),
      }
    })
    .filter(Boolean)

  if (restoredItems.length === 0) return { state: snapshot(deviceId), restored: false }
  device.items = restoredItems
  if (input.settings && typeof input.settings === 'object') {
    if (typeof input.settings.budget === 'number') {
      device.settings.budget = Math.max(20, cleanPrice(input.settings.budget))
    }
    if (input.settings.theme === 'dark' || input.settings.theme === 'light') {
      device.settings.theme = input.settings.theme
    }
  }
  await persist()
  return { state: snapshot(deviceId), restored: true }
}

export { CATALOG, CATEGORIES, DEFAULT_ADDRESS }
