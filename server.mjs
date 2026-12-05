import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  addCatalogItem,
  addCustomItem,
  bootstrapPayload,
  createOrder,
  getDevice,
  loadStore,
  markAllNotificationsRead,
  markNotificationRead,
  removeItem,
  resetDevice,
  restoreDevice,
  setAllChecked,
  snapshot,
  storageInfo,
  updateItem,
  updateSettings,
} from './server/store.mjs'

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'dist')
const port = Number(process.env.PORT) || 3000
const MAX_BODY = 64 * 1024
const DEVICE_RE = /^[A-Za-z0-9_-]{8,64}$/

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}

/* ------------------------------------------------------------ tiny helpers */

const json = (res, status, payload) => {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(body)
}

async function readJson(req) {
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY) throw Object.assign(new Error('payload-too-large'), { status: 413 })
    chunks.push(chunk)
  }
  if (chunks.length === 0) return {}
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    throw Object.assign(new Error('invalid-json'), { status: 400 })
  }
}

const deviceFrom = (req) => {
  const header = req.headers['x-device-id']
  const value = Array.isArray(header) ? header[0] : header
  return typeof value === 'string' && DEVICE_RE.test(value) ? value : null
}

/* ------------------------------------------------------- basic rate limiting */

const buckets = new Map()
const RATE_LIMIT = 240
const RATE_WINDOW = 60_000

function rateLimited(ip) {
  const now = Date.now()
  const entry = buckets.get(ip)
  if (!entry || now - entry.start > RATE_WINDOW) {
    buckets.set(ip, { start: now, count: 1 })
    if (buckets.size > 5000) buckets.clear()
    return false
  }
  entry.count += 1
  return entry.count > RATE_LIMIT
}

/* -------------------------------------------------------------------- routes */

async function handleApi(req, res, pathname) {
  const method = req.method || 'GET'

  if (pathname === '/api/health' && method === 'GET') {
    const info = storageInfo()
    json(res, 200, {
      ok: true,
      app: 'shop',
      version: '1.1.0',
      storage: info,
      products: info.products,
      uptime: Math.round(process.uptime()),
    })
    return true
  }

  const deviceId = deviceFrom(req)
  if (!deviceId) {
    json(res, 400, {
      ok: false,
      error: 'missing-device',
      message: 'A valid x-device-id header is required.',
    })
    return true
  }

  if (pathname === '/api/bootstrap' && method === 'GET') {
    getDevice(deviceId)
    json(res, 200, { ok: true, ...bootstrapPayload(deviceId) })
    return true
  }

  if (pathname === '/api/state' && method === 'GET') {
    json(res, 200, { ok: true, state: snapshot(deviceId) })
    return true
  }

  if (pathname === '/api/items' && method === 'POST') {
    const body = await readJson(req)
    const result = body.productId
      ? await addCatalogItem(deviceId, String(body.productId), body.qty)
      : await addCustomItem(deviceId, body.custom ?? body)
    if (result.error === 'unknown-product') {
      json(res, 404, { ok: false, error: 'unknown-product' })
      return true
    }
    if (result.error === 'name-required') {
      json(res, 400, { ok: false, error: 'name-required', message: 'Item name is required.' })
      return true
    }
    json(res, 201, { ok: true, state: result.state })
    return true
  }

  if (pathname === '/api/items/check-all' && method === 'POST') {
    const body = await readJson(req)
    const result = await setAllChecked(deviceId, body.checked !== false)
    json(res, 200, { ok: true, state: result.state })
    return true
  }

  const itemMatch = pathname.match(/^\/api\/items\/([A-Za-z0-9_-]{1,64})$/)
  if (itemMatch) {
    if (method === 'PATCH') {
      const body = await readJson(req)
      const result = await updateItem(deviceId, itemMatch[1], body)
      if (result.error === 'not-found') {
        json(res, 404, { ok: false, error: 'not-found' })
        return true
      }
      json(res, 200, { ok: true, removed: Boolean(result.removed), state: result.state })
      return true
    }
    if (method === 'DELETE') {
      const result = await removeItem(deviceId, itemMatch[1])
      if (result.error === 'not-found') {
        json(res, 404, { ok: false, error: 'not-found' })
        return true
      }
      json(res, 200, { ok: true, state: result.state })
      return true
    }
  }

  if (pathname === '/api/orders' && method === 'GET') {
    json(res, 200, { ok: true, orders: snapshot(deviceId).orders })
    return true
  }

  if (pathname === '/api/orders' && method === 'POST') {
    const body = await readJson(req)
    const result = await createOrder(deviceId, body)
    if (result.error === 'empty-list') {
      json(res, 409, { ok: false, error: 'empty-list', message: 'Add items before ordering.' })
      return true
    }
    if (result.error === 'address-required') {
      json(res, 400, {
        ok: false,
        error: 'address-required',
        message: 'A delivery address is required.',
      })
      return true
    }
    json(res, 201, { ok: true, order: result.order, state: result.state })
    return true
  }

  if (pathname === '/api/notifications/read-all' && method === 'POST') {
    const result = await markAllNotificationsRead(deviceId)
    json(res, 200, { ok: true, state: result.state })
    return true
  }

  const readMatch = pathname.match(/^\/api\/notifications\/([A-Za-z0-9_-]{1,64})\/read$/)
  if (readMatch && method === 'POST') {
    const result = await markNotificationRead(deviceId, readMatch[1])
    if (result.error === 'not-found') {
      json(res, 404, { ok: false, error: 'not-found' })
      return true
    }
    json(res, 200, { ok: true, state: result.state })
    return true
  }

  if (pathname === '/api/settings' && method === 'PATCH') {
    const body = await readJson(req)
    const result = await updateSettings(deviceId, body)
    json(res, 200, { ok: true, state: result.state })
    return true
  }

  if (pathname === '/api/reset' && method === 'POST') {
    const result = await resetDevice(deviceId)
    json(res, 200, { ok: true, state: result.state })
    return true
  }

  if (pathname === '/api/restore' && method === 'POST') {
    const body = await readJson(req)
    const result = await restoreDevice(deviceId, body)
    json(res, 200, { ok: true, restored: result.restored, state: result.state })
    return true
  }

  json(res, 404, { ok: false, error: 'not-found', message: `No API route for ${method} ${pathname}` })
  return true
}

/* -------------------------------------------------------------- static files */

async function serveStatic(req, res, pathname) {
  let filePath = normalize(join(root, pathname))
  if (!filePath.startsWith(root + sep) && filePath !== root) {
    res.writeHead(403, { 'content-type': 'text/plain' }).end('Forbidden')
    return
  }
  try {
    const info = await stat(filePath)
    if (info.isDirectory()) filePath = join(filePath, 'index.html')
  } catch {
    filePath = join(root, 'index.html')
  }
  try {
    const body = await readFile(filePath)
    const ext = extname(filePath)
    const isHashed = /[\\/]assets[\\/]/.test(filePath)
    res.writeHead(200, {
      'content-type': MIME[ext] || 'application/octet-stream',
      'content-length': body.length,
      'cache-control': isHashed ? 'public, max-age=31536000, immutable' : 'no-cache',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
    })
    res.end(body)
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found')
  }
}

/* ---------------------------------------------------------------- the server */

const server = createServer(async (req, res) => {
  const started = Date.now()
  const pathname = decodeURIComponent((req.url || '/').split('?')[0])

  try {
    if (rateLimited(req.socket.remoteAddress || 'unknown')) {
      json(res, 429, { ok: false, error: 'rate-limited', message: 'Too many requests.' })
      return
    }

    if (pathname.startsWith('/api/')) {
      await handleApi(req, res, pathname)
      return
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      json(res, 405, { ok: false, error: 'method-not-allowed' })
      return
    }

    await serveStatic(req, res, pathname === '/' ? '/index.html' : pathname)
  } catch (error) {
    const status = error?.status ?? 500
    if (status >= 500) console.error('[shop] request failed:', pathname, error)
    if (!res.headersSent) {
      json(res, status, {
        ok: false,
        error: error?.message || 'server-error',
        message: status >= 500 ? 'Something went wrong on the server.' : error?.message,
      })
    }
  } finally {
    if (process.env.SHOP_LOG !== 'off' && pathname.startsWith('/api/')) {
      console.log(`${req.method} ${pathname} ${res.statusCode} ${Date.now() - started}ms`)
    }
  }
})

await loadStore()

server.listen(port, '0.0.0.0', () => {
  const info = storageInfo()
  console.log(`Shop app + API listening on http://0.0.0.0:${port}`)
  console.log(`[shop] storage: ${info.driver} · ${info.products} products · ${info.devices} devices`)
})

const shutdown = () => {
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(0), 5000).unref()
}
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
