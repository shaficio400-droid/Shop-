/**
 * Server-side product catalog — the single source of truth for the Shop app.
 * The client fetches this from GET /api/bootstrap and only keeps a local copy
 * as an offline fallback.
 */

export const CATEGORIES = ['All', 'Grains', 'Oils', 'Pasta', 'Fresh', 'Household', 'Pantry']

export const CATALOG = [
  { id: 'bariis', name: 'Bariis', quantity: '10 kg', price: 15, category: 'Grains', icon: 'grain', tint: 'amber' },
  { id: 'soqar', name: 'Soqar', quantity: '5 kg', price: 5, category: 'Grains', icon: 'grain', tint: 'violet' },
  { id: 'saliida-cadeey', name: 'Saliida cadeey', quantity: '2 dhalo', price: 6, category: 'Oils', icon: 'bottle', tint: 'sky' },
  { id: 'saliid-macsaro', name: 'Saliid macsaro', quantity: '2 dhalo', price: 8, category: 'Oils', icon: 'bottle', tint: 'amber' },
  { id: 'baasto-barbaar', name: 'Baasto barbaar', quantity: '5 baakad', price: 5, category: 'Pasta', icon: 'pasta', tint: 'rose' },
  { id: 'baasto-fiino', name: 'Baasto fiino', quantity: '5 baakad', price: 5, category: 'Pasta', icon: 'pasta', tint: 'emerald' },
  { id: 'baasto-makuurri', name: 'Baasto makuurri', quantity: '5 baakad', price: 5, category: 'Pasta', icon: 'pasta', tint: 'violet' },
  { id: 'oomo', name: 'Oomo', quantity: '2 baakad', price: 4, category: 'Pantry', icon: 'bag', tint: 'slate' },
  { id: 'shaampo', name: 'Shaampo', quantity: '2 dhalo', price: 6, category: 'Household', icon: 'soap', tint: 'sky' },
  { id: 'saanboon-maris', name: 'Saanboon maris', quantity: '3 xabo', price: 3, category: 'Household', icon: 'spray', tint: 'emerald' },
  { id: 'saliida-tinta', name: 'Saliida tinta', quantity: '2 dhalo', price: 4, category: 'Household', icon: 'drop', tint: 'rose' },
  { id: 'saliid-qunbo', name: 'Saliid qunbo', quantity: '2 dhalo', price: 4, category: 'Oils', icon: 'bottle', tint: 'emerald' },
  { id: 'qarafo', name: 'Qarafo', quantity: '2 xabo', price: 2, category: 'Household', icon: 'spray', tint: 'slate' },
  { id: 'caleyna', name: 'Caleyna', quantity: '2 baakad', price: 2, category: 'Household', icon: 'leaf', tint: 'rose' },
  { id: 'qaxwo', name: 'Qaxwo', quantity: '1 baakad', price: 3, category: 'Pantry', icon: 'coffee', tint: 'amber' },
  { id: 'caano', name: 'Caano cusub', quantity: '1 litre', price: 2, category: 'Fresh', icon: 'milk', tint: 'sky' },
  { id: 'beer', name: 'Beer (eggs)', quantity: '12 xabo', price: 4, category: 'Fresh', icon: 'egg', tint: 'amber' },
  { id: 'rooti', name: 'Rooti', quantity: '4 xabo', price: 2, category: 'Fresh', icon: 'bread', tint: 'rose' },
  { id: 'muus', name: 'Muus', quantity: '1 kg', price: 3, category: 'Fresh', icon: 'leaf', tint: 'emerald' },
  { id: 'yaanyo', name: 'Yaanyo', quantity: '1 kg', price: 3, category: 'Fresh', icon: 'leaf', tint: 'rose' },
  { id: 'tufaax', name: 'Tufaax', quantity: '1 kg', price: 4, category: 'Fresh', icon: 'leaf', tint: 'violet' },
]

export const CATALOG_BY_ID = new Map(CATALOG.map((product) => [product.id, product]))

/** Household staples that start on a brand-new list. */
export const STARTER_IDS = [
  'bariis',
  'soqar',
  'saliida-cadeey',
  'baasto-barbaar',
  'shaampo',
  'caleyna',
  'qaxwo',
]

export const DEFAULT_BUDGET = 120

export const DEFAULT_ADDRESS = 'Hodan District, Mogadishu'

export const DELIVERY_SLOTS = [
  'Today · 5:00 – 7:00 PM',
  'Today · 7:00 – 9:00 PM',
  'Tomorrow · 9:00 – 11:00 AM',
  'Tomorrow · 4:00 – 6:00 PM',
]

export const STARTER_NOTIFICATIONS = [
  {
    id: 'n1',
    kind: 'reminder',
    title: 'Your list is ready for the market',
    body: 'Bariis and Qaxwo are the last two items left to tick off this week.',
    time: '9:42 AM',
    group: 'Today',
    unread: true,
  },
  {
    id: 'n2',
    kind: 'offer',
    title: 'Saliid macsaro is 15% off',
    body: 'A local vendor near you dropped the price on 2-dhalo bottles today only.',
    time: '8:10 AM',
    group: 'Today',
    unread: true,
  },
  {
    id: 'n3',
    kind: 'system',
    title: 'Your list now syncs with the Shop server',
    body: 'Everything you add is saved on our server and mirrored on this device — still no account needed.',
    time: 'Yesterday',
    group: 'Earlier',
    unread: false,
  },
  {
    id: 'n4',
    kind: 'list',
    title: 'Weekly budget is on track',
    body: 'You are planning $42 of your $120 budget. Nice pacing this week.',
    time: 'Yesterday',
    group: 'Earlier',
    unread: false,
  },
  {
    id: 'n5',
    kind: 'system',
    title: 'New: shop without an account',
    body: 'Your list and preferences stay tied to this device — no sign-up needed.',
    time: 'Monday',
    group: 'Earlier',
    unread: false,
  },
]
