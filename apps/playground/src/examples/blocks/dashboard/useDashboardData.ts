import dayjs from 'dayjs'
import { fetchDemoData } from '@/utils/demoData'

export type DashboardRange = '7d' | '30d'
export type OrderStatus = 'paid' | 'pending' | 'refunded' | 'cancelled'
export type StatKey = 'revenue' | 'orders' | 'visitors' | 'conversion'
export type ProductKey = 'lamp' | 'desk' | 'sofa' | 'vase'
export type ChannelKey = 'direct' | 'partner' | 'overseas' | 'content'

export interface StatItem {
  key: StatKey
  value: number
  delta: number
  spark: number[]
}

export interface TrendPoint {
  date: string
  revenue: number
  target: number
}

export interface ChannelItem {
  key: ChannelKey
  value: number
}

export interface ProductItem {
  key: ProductKey
  sales: number
  share: number
}

export interface ActivityItem {
  id: number
  kind: 'order' | 'member' | 'alert'
  orderId?: string
  amount?: number
  customer?: string
  productKey?: ProductKey
  count?: number
  minutes: number
}

export interface DashboardSummary {
  stats: StatItem[]
  trend: TrendPoint[]
  channels: ChannelItem[]
  products: ProductItem[]
  activities: ActivityItem[]
}

export interface OrderRow {
  id: string
  customer: string
  productKey: ProductKey
  amount: number
  status: OrderStatus
  date: string
}

export interface OrderQuery {
  current: number
  pageSize: number
  keyword?: string
  customer?: string
  status?: OrderStatus | null
}

export const ORDER_STATUSES: OrderStatus[] = ['paid', 'pending', 'refunded', 'cancelled']

const PRODUCT_KEYS: ProductKey[] = ['lamp', 'desk', 'sofa', 'vase']
const CUSTOMERS = [
  'Acme Studio',
  'Northwind',
  'Mono Lab',
  'Bamboo & Co.',
  'Pine Works',
  'Ocean Digital',
  'Studio Kite',
  'Nova Retail',
]
const STATUS_PATTERN: OrderStatus[] = [
  'paid',
  'paid',
  'pending',
  'paid',
  'refunded',
  'paid',
  'cancelled',
  'paid',
  'pending',
]
const AMOUNTS = [2680, 4590, 1280, 399, 1680, 6200, 890, 3280]

const SEVEN_DAY_REVENUE = [24800, 27600, 25900, 32400, 30100, 35800, 38900]

const TREND_TARGET = 32000

function createTrend(range: DashboardRange): TrendPoint[] {
  const days = range === '7d' ? 7 : 30
  return Array.from({ length: days }, (_, index) => {
    const date = dayjs('2026-12-04').subtract(days - 1 - index, 'day')
    const revenue =
      range === '7d'
        ? SEVEN_DAY_REVENUE[index]
        : Math.round(28000 + Math.sin(index / 4) * 5200 + (index % 6) * 780 + index * 120)
    return {
      date: date.format('MM/DD'),
      revenue,
      target: TREND_TARGET,
    }
  })
}

function createSummary(range: DashboardRange): DashboardSummary {
  const isWeek = range === '7d'
  return {
    stats: [
      {
        key: 'revenue',
        value: isWeek ? 286400 : 1128600,
        delta: 12.8,
        spark: [38, 52, 46, 64, 58, 73, 68, 82, 76, 91, 86, 100],
      },
      {
        key: 'orders',
        value: isWeek ? 1284 : 5132,
        delta: 8.4,
        spark: [42, 48, 55, 51, 62, 59, 71, 68, 77, 74, 86, 92],
      },
      {
        key: 'visitors',
        value: isWeek ? 38920 : 152400,
        delta: -2.1,
        spark: [72, 66, 74, 69, 61, 65, 58, 62, 55, 59, 52, 56],
      },
      {
        key: 'conversion',
        value: isWeek ? 3.26 : 3.37,
        delta: 0.42,
        spark: [45, 49, 47, 54, 52, 58, 55, 63, 61, 68, 66, 72],
      },
    ],
    trend: createTrend(range),
    channels: [
      { key: 'direct', value: 486 },
      { key: 'partner', value: 352 },
      { key: 'overseas', value: 268 },
      { key: 'content', value: 178 },
    ],
    products: [
      { key: 'lamp', sales: 324, share: 86 },
      { key: 'desk', sales: 268, share: 71 },
      { key: 'sofa', sales: 196, share: 52 },
      { key: 'vase', sales: 142, share: 38 },
    ],
    activities: [
      { id: 1, kind: 'order', orderId: 'BM-10248', amount: 2680, minutes: 6 },
      { id: 2, kind: 'member', customer: 'Mono Lab', minutes: 24 },
      { id: 3, kind: 'alert', productKey: 'vase', count: 4, minutes: 48 },
      { id: 4, kind: 'order', orderId: 'BM-10247', amount: 960, minutes: 76 },
      { id: 5, kind: 'member', customer: 'Pine Works', minutes: 132 },
    ],
  }
}

export function fetchDashboardSummary(range: DashboardRange) {
  return fetchDemoData(() => createSummary(range), 760)
}

export const DEMO_ORDERS: OrderRow[] = Array.from({ length: 57 }, (_, index) => ({
  id: `BM-${10248 - index}`,
  customer: CUSTOMERS[(index * 3) % CUSTOMERS.length],
  productKey: PRODUCT_KEYS[index % PRODUCT_KEYS.length],
  amount: AMOUNTS[index % AMOUNTS.length],
  status: STATUS_PATTERN[index % STATUS_PATTERN.length],
  date: dayjs('2026-12-04 18:30')
    .subtract(index * 5, 'hour')
    .format('MM-DD HH:mm'),
}))

export function fetchOrderRows(query: OrderQuery) {
  return fetchDemoData(() => {
    const keyword = query.keyword?.trim().toLowerCase() ?? ''
    const customer = query.customer?.trim().toLowerCase() ?? ''
    const status = query.status

    const rows = DEMO_ORDERS.filter(row => {
      if (keyword && !`${row.id} ${row.customer}`.toLowerCase().includes(keyword)) return false
      if (customer && !row.customer.toLowerCase().includes(customer)) return false
      if (status && row.status !== status) return false
      return true
    })

    const start = (query.current - 1) * query.pageSize
    return {
      data: rows.slice(start, start + query.pageSize),
      total: rows.length,
    }
  }, 520)
}

export function formatCount(value: number, locale: 'zh' | 'en') {
  return new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : 'en-US').format(value)
}

export function formatMoney(value: number, locale: 'zh' | 'en') {
  return `¥${formatCount(value, locale)}`
}
