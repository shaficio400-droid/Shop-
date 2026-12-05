export type Category =
  | 'All'
  | 'Grains'
  | 'Oils'
  | 'Pasta'
  | 'Household'
  | 'Pantry'
  | 'Fresh'

export type IconName =
  | 'grain'
  | 'bottle'
  | 'pasta'
  | 'soap'
  | 'coffee'
  | 'leaf'
  | 'milk'
  | 'egg'
  | 'bread'
  | 'spray'
  | 'drop'
  | 'bag'

export type Tint = 'violet' | 'amber' | 'emerald' | 'sky' | 'rose' | 'slate'

export type Product = {
  id: string
  name: string
  quantity: string
  price: number
  category: Exclude<Category, 'All'>
  icon: IconName
  tint: Tint
}

/**
 * Catalog seeded from the household list in shop_list.csv
 * (Somali grocery staples), plus a few fresh goods for the Explore grid.
 */
export const PRODUCTS: Product[] = [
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

export const CATEGORIES: Category[] = [
  'All',
  'Grains',
  'Oils',
  'Pasta',
  'Household',
  'Pantry',
  'Fresh',
]

/** Items already on the shopping list on first launch. */
export const STARTER_IDS = [
  'bariis',
  'soqar',
  'saliida-cadeey',
  'baasto-barbaar',
  'shaampo',
  'caleyna',
  'qaxwo',
]

export const WEEKLY_BUDGET = 120

export type NotificationKind = 'delivery' | 'reminder' | 'offer' | 'system' | 'list'

export type AppNotification = {
  id: string
  kind: NotificationKind
  title: string
  body: string
  time: string
  group: 'Today' | 'Earlier'
  unread: boolean
}

export const STARTER_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    kind: 'reminder',
    title: 'Your list is ready for the market',
    body: '7 items are waiting — Bariis and Qaxwo are the last two left to tick off.',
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
    kind: 'delivery',
    title: 'Delivery arriving at 6:30 PM',
    body: 'Your pantry order is packed and handed to the courier. Track it any time.',
    time: 'Yesterday',
    group: 'Earlier',
    unread: false,
  },
  {
    id: 'n4',
    kind: 'list',
    title: 'Weekly budget is on track',
    body: 'You have spent $42 of your $120 budget. Nice pacing this week.',
    time: 'Yesterday',
    group: 'Earlier',
    unread: false,
  },
  {
    id: 'n5',
    kind: 'system',
    title: 'New: shop without an account',
    body: 'Your list and preferences now stay on this device — no sign-up needed.',
    time: 'Monday',
    group: 'Earlier',
    unread: false,
  },
]
