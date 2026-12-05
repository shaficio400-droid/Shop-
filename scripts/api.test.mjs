/**
 * End-to-end API check for the Shop backend.
 *
 * Boots the real server against a throwaway data directory, then exercises the
 * whole household flow: bootstrap, list mutations, validation, checkout,
 * order history, settings, notifications and per-device isolation.
 *
 * Run with: node scripts/api.test.mjs
 */
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const PORT = 4300 + Math.floor(Math.random() * 500)
const BASE = `http://127.0.0.1:${PORT}`
const DATA_DIR = await mkdtemp(join(tmpdir(), 'shop-api-test-'))
const DEVICE = 'test-device-alpha'
const OTHER = 'test-device-bravo'

let failures = 0
let passes = 0

function check(condition, label, detail) {
  if (condition) {
    passes += 1
    console.log(`  ok   ${label}`)
  } else {
    failures += 1
    console.error(`  FAIL ${label}${detail === undefined ? '' : ` → ${JSON.stringify(detail)}`}`)
  }
}

async function call(path, { method = 'GET', body, device = DEVICE } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'content-type': 'application/json', 'x-device-id': device },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }
  return { status: response.status, data }
}

const server = spawn(process.execPath, ['server.mjs'], {
  env: { ...process.env, PORT: String(PORT), SHOP_DATA_DIR: DATA_DIR, SHOP_LOG: 'off' },
  stdio: ['ignore', 'pipe', 'pipe'],
})

let serverLog = ''
server.stdout.on('data', (chunk) => (serverLog += chunk))
server.stderr.on('data', (chunk) => (serverLog += chunk))

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`${BASE}/api/health`)
      if (response.ok) return true
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 150))
  }
  return false
}

try {
  const up = await waitForServer()
  check(up, 'server boots and answers /api/health')
  if (!up) throw new Error(`server did not start:\n${serverLog}`)

  console.log('\nbootstrap + catalog')
  const bootstrap = await call('/api/bootstrap')
  check(bootstrap.status === 200, 'GET /api/bootstrap → 200', bootstrap.status)
  check(bootstrap.data.products.length === 21, 'catalog served by the API has 21 products', bootstrap.data.products.length)
  check(bootstrap.data.state.items.length === 7, 'starter list has 7 items', bootstrap.data.state.items.length)
  check(bootstrap.data.state.total === 42, 'starter list totals $42', bootstrap.data.state.total)
  check(
    bootstrap.data.state.items[0].productId === 'bariis',
    'items carry a productId reference',
    bootstrap.data.state.items[0],
  )
  check(Array.isArray(bootstrap.data.deliverySlots) && bootstrap.data.deliverySlots.length > 0, 'delivery slots are served')

  console.log('\nlist mutations')
  const added = await call('/api/items', { method: 'POST', body: { productId: 'caano' } })
  check(added.status === 201, 'POST /api/items adds a product', added.status)
  check(added.data.state.items.length === 8, 'list grows to 8 items', added.data.state.items.length)
  check(added.data.state.total === 44, 'total recalculated to $44', added.data.state.total)

  const again = await call('/api/items', { method: 'POST', body: { productId: 'caano' } })
  const caano = again.data.state.items.find((item) => item.productId === 'caano')
  check(caano?.qty === 2, 'adding the same product increments quantity', caano?.qty)
  check(again.data.state.total === 46, 'total recalculated to $46', again.data.state.total)

  const unknown = await call('/api/items', { method: 'POST', body: { productId: 'not-real' } })
  check(unknown.status === 404, 'unknown product is rejected with 404', unknown.status)

  const checked = await call(`/api/items/${caano.id}`, { method: 'PATCH', body: { checked: true } })
  const checkedRow = checked.data.state.items.find((item) => item.id === caano.id)
  check(checkedRow?.checked === true, 'PATCH marks an item as checked')

  const checkAll = await call('/api/items/check-all', { method: 'POST', body: { checked: true } })
  check(
    checkAll.data.state.items.every((item) => item.checked),
    'check-all marks every item',
  )

  const removed = await call(`/api/items/${caano.id}`, { method: 'DELETE' })
  check(removed.data.state.items.length === 7, 'DELETE removes the item', removed.data.state.items.length)
  check(removed.data.state.total === 42, 'total back to $42', removed.data.state.total)

  console.log('\ncustom item')
  const custom = await call('/api/items', {
    method: 'POST',
    body: { custom: { name: 'Basbaas', quantity: '1 kg', price: 2, category: 'Fresh' } },
  })
  const customRow = custom.data.state.items.find((item) => item.name === 'Basbaas')
  check(Boolean(customRow?.custom), 'custom item stored with custom flag', customRow?.name)
  check(custom.data.state.total === 44, 'custom price included in total', custom.data.state.total)
  const dropped = await call(`/api/items/${customRow.id}`, { method: 'DELETE' })
  check(dropped.data.state.items.length === 7, 'custom item removed', dropped.data.state.items.length)

  console.log('\ncheckout')
  const noAddress = await call('/api/orders', {
    method: 'POST',
    body: { address: '   ', slot: 'Today · 5:00 – 7:00 PM' },
  })
  check(noAddress.status === 400, 'checkout without an address is rejected', noAddress.status)

  const slot = bootstrap.data.deliverySlots[0]
  const placed = await call('/api/orders', {
    method: 'POST',
    body: { address: 'Hodan District, Mogadishu', slot },
  })
  check(placed.status === 201 || placed.status === 200, 'POST /api/orders creates an order', placed.status)
  const order = placed.data.order
  check(/^SH-[A-Z0-9]{6}$/.test(order.code), 'order has a real reference code', order.code)
  check(order.itemCount === 7, 'order records the item count', order.itemCount)
  check(order.total === 42, 'order records the total', order.total)
  check(order.slot === slot, 'order records the delivery window', order.slot)
  check(order.status === 'confirmed', 'order status is confirmed', order.status)
  check(placed.data.state.items.length === 0, 'checkout clears the list', placed.data.state.items.length)
  check(placed.data.state.orders.length === 1, 'order stored in history', placed.data.state.orders.length)
  check(
    placed.data.state.notifications.some((notification) => notification.title.includes(order.code)),
    'checkout creates a delivery notification for that order',
  )

  const history = await call('/api/orders')
  check(history.data.orders.length === 1, 'GET /api/orders returns the saved order', history.data.orders.length)

  const emptyOrder = await call('/api/orders', {
    method: 'POST',
    body: { address: 'Hodan District, Mogadishu', slot },
  })
  check(emptyOrder.status === 409, 'ordering an empty list is rejected with 409', emptyOrder.status)

  console.log('\nsettings + notifications')
  const settings = await call('/api/settings', { method: 'PATCH', body: { budget: 150, theme: 'dark' } })
  check(settings.data.state.settings.budget === 150, 'budget persisted', settings.data.state.settings.budget)
  check(settings.data.state.settings.theme === 'dark', 'theme persisted', settings.data.state.settings.theme)

  const readAll = await call('/api/notifications/read-all', { method: 'POST' })
  check(
    readAll.data.state.notifications.every((notification) => !notification.unread),
    'read-all clears unread notifications',
  )

  console.log('\ndurability')
  const raw = await readFile(join(DATA_DIR, 'shop.json'), 'utf8')
  const persisted = JSON.parse(raw)
  check(
    JSON.stringify(persisted).includes(order.code),
    'order written to the on-disk database',
  )
  check(persisted.devices?.[DEVICE]?.settings?.budget === 150, 'settings written to disk')

  console.log('\nper-device isolation')
  const other = await call('/api/bootstrap', { device: OTHER })
  check(other.data.state.items.length === 7, 'a second device starts with its own list', other.data.state.items.length)
  check(other.data.state.orders.length === 0, 'a second device sees no foreign orders', other.data.state.orders.length)
  check(other.data.state.settings.budget === 120, 'a second device has its own settings', other.data.state.settings.budget)

  console.log('\nrestore + reset')
  const restore = await call('/api/restore', {
    method: 'POST',
    device: OTHER,
    body: {
      items: [
        {
          id: 'restored-1',
          productId: 'bariis',
          name: 'Bariis',
          quantity: '10 kg',
          price: 15,
          category: 'Grains',
          icon: 'grain',
          tint: 'amber',
          qty: 2,
          checked: false,
          custom: false,
        },
      ],
      settings: { budget: 200 },
    },
  })
  check(restore.data.restored === true, 'restore accepts a saved client list', restore.data.restored)
  check(restore.data.state.items.length === 1, 'restored list replaces the server list', restore.data.state.items.length)
  check(restore.data.state.total === 30, 'restored total recalculated', restore.data.state.total)

  const guarded = await call('/api/restore', {
    method: 'POST',
    body: { items: [{ name: 'Overwrite attempt', price: 1, qty: 1, category: 'Pantry' }] },
  })
  check(guarded.data.restored === false, 'restore never overwrites a device that already has real data')

  const reset = await call('/api/reset', { method: 'POST' })
  check(reset.data.state.items.length === 7, 'reset returns the starter list', reset.data.state.items.length)
  check(reset.data.state.orders.length === 0, 'reset clears order history', reset.data.state.orders.length)

  console.log('\nstatic app shell')
  const shell = await fetch(`${BASE}/`)
  const html = await shell.text()
  check(shell.status === 200, 'GET / serves the app shell', shell.status)
  check(html.includes('<div id="root">'), 'shell contains the React mount point')
  const deep = await fetch(`${BASE}/some/deep/route`)
  check(deep.status === 200, 'unknown path falls back to the SPA', deep.status)
} catch (error) {
  failures += 1
  console.error('\nFATAL', error)
} finally {
  server.kill('SIGTERM')
  await new Promise((resolve) => server.once('exit', resolve))
  await rm(DATA_DIR, { recursive: true, force: true })
}

console.log(`\n${passes} passed, ${failures} failed`)
if (failures > 0) process.exit(1)
