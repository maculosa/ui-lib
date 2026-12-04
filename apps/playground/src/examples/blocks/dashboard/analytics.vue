<script setup lang="ts">
import { computed, h, onMounted, reactive, ref, watch } from 'vue'
import {
  NButton,
  NGrid,
  NGridItem,
  NInput,
  NRadioButton,
  NRadioGroup,
  NSkeleton,
  NTag,
  useMessage,
} from 'naive-ui'
import { Chart } from '@banmao/datav'
import { ProTable } from '@banmao/procomponent'
import type { ProTableInstance, ProTableRequest } from '@banmao/procomponent'
import BrandMark from '@/components/BrandMark/index.vue'
import { locale, t } from '@/locales'
import {
  ORDER_STATUSES,
  fetchDashboardSummary,
  fetchOrderRows,
  formatCount,
  formatMoney,
} from './useDashboardData'
import type {
  ActivityItem,
  DashboardRange,
  DashboardSummary,
  OrderRow,
  OrderStatus,
  StatItem,
  StatKey,
} from './useDashboardData'

const message = useMessage()
const navItems = [
  { key: 'overview', icon: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z' },
  { key: 'orders', icon: 'M4 7l8-3 8 3v10l-8 3-8-3zM4 7l8 3 8-3M12 10v10' },
  {
    key: 'customers',
    icon: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 9.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM17 11a3 3 0 1 0 0-6M21 19v-1a4 4 0 0 0-3-3.87',
  },
  { key: 'products', icon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9' },
  { key: 'analytics', icon: 'M4 19V5M4 19h16M8 16v-5M12.5 16V8M17 16v-3' },
  { key: 'settings', icon: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M8 14v6' },
]

const STAT_METAS: StatKey[] = ['revenue', 'orders', 'visitors', 'conversion']

const range = ref<DashboardRange>('7d')
const summary = ref<DashboardSummary | null>(null)
const summaryLoading = ref(true)
const refreshing = ref(false)
const lastUpdated = ref('')
const keyword = ref('')
const tableParams = reactive({ keyword: '' })
const tableRef = ref<ProTableInstance | null>(null)
let summarySeq = 0

const statCards = computed(() =>
  STAT_METAS.map(key => ({
    key,
    data: summary.value?.stats.find(item => item.key === key),
  }))
)
const trendData = computed(() => summary.value?.trend ?? [])
const channelData = computed(
  () =>
    summary.value?.channels.map(item => ({
      name: t(`blocks.dashboard.channel.${item.key}`),
      value: item.value,
    })) ?? []
)
const products = computed(() => summary.value?.products ?? [])
const activities = computed(() => summary.value?.activities ?? [])

const trendSeries = computed(() => [
  { type: 'bar' as const, name: t('blocks.dashboard.revenue') },
  { type: 'line' as const, name: t('blocks.dashboard.target') },
])
const channelSeries = computed(() => [
  { type: 'bar' as const, name: t('blocks.dashboard.ordersSeries') },
])

const statusOptions = computed(() =>
  ORDER_STATUSES.map(status => ({
    label: t(`blocks.dashboard.status.${status}`),
    value: status,
  }))
)

const STATUS_TAG_TYPE: Record<OrderStatus, 'success' | 'warning' | 'info' | 'default'> = {
  paid: 'success',
  pending: 'warning',
  refunded: 'info',
  cancelled: 'default',
}

const columns = computed(() => [
  {
    title: t('blocks.dashboard.columns.order'),
    key: 'id',
    minWidth: 140,
    fixed: 'left' as const,
    hideInSearch: true,
    render: (row: OrderRow) =>
      h(
        NButton,
        {
          text: true,
          type: 'primary',
          size: 'small',
          onClick: () => message.info(t('blocks.dashboard.orderDemo', { id: row.id })),
        },
        { default: () => row.id }
      ),
  },
  {
    title: t('blocks.dashboard.columns.customer'),
    key: 'customer',
    minWidth: 130,
    valueType: 'text',
  },
  {
    title: t('blocks.dashboard.columns.product'),
    key: 'productKey',
    minWidth: 130,
    hideInSearch: true,
    render: (row: OrderRow) => t(`blocks.dashboard.product.${row.productKey}`),
  },
  {
    title: t('blocks.dashboard.columns.amount'),
    key: 'amount',
    width: 110,
    align: 'right' as const,
    hideInSearch: true,
    render: (row: OrderRow) => formatMoney(row.amount, locale.value),
  },
  {
    title: t('blocks.dashboard.columns.status'),
    key: 'status',
    width: 110,
    valueType: 'select',
    options: statusOptions.value,
    render: (row: OrderRow) =>
      h(
        NTag,
        { size: 'small', bordered: false, type: STATUS_TAG_TYPE[row.status] },
        { default: () => t(`blocks.dashboard.status.${row.status}`) }
      ),
  },
  {
    title: t('blocks.dashboard.columns.date'),
    key: 'date',
    width: 130,
    hideInSearch: true,
  },
])

const pagination = {
  pageSize: 6,
  pageSizes: [6, 10, 20],
  showSizePicker: true,
}
const toolbar = {
  density: false,
  fullscreen: false,
  columnSetting: false,
}
const searchConfig = computed(() => ({
  gridCols: 2,
  labelPlacement: 'top' as const,
  showAdvancedButton: false,
  searchText: t('blocks.dashboard.searchAction'),
  resetText: t('blocks.dashboard.resetAction'),
}))

const requestOrders: ProTableRequest<OrderRow> = async params => {
  const { current, pageSize, keyword: tableKeyword, customer, status } = params
  return fetchOrderRows({
    current,
    pageSize,
    keyword: typeof tableKeyword === 'string' ? tableKeyword : undefined,
    customer: typeof customer === 'string' ? customer : undefined,
    status: typeof status === 'string' ? (status as OrderStatus) : undefined,
  })
}

function getRowKey(row: OrderRow) {
  return row.id
}

async function loadSummary(showSkeleton = true) {
  const seq = ++summarySeq
  if (showSkeleton) summaryLoading.value = true
  try {
    const data = await fetchDashboardSummary(range.value)
    if (seq !== summarySeq) return
    summary.value = data
    lastUpdated.value = new Date().toLocaleTimeString(locale.value === 'zh' ? 'zh-CN' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  } finally {
    if (seq === summarySeq) summaryLoading.value = false
  }
}

onMounted(() => {
  loadSummary()
})

watch(range, () => {
  loadSummary()
})

function formatStat(item: StatItem) {
  if (item.key === 'revenue') return formatMoney(item.value, locale.value)
  if (item.key === 'conversion') return `${item.value.toFixed(2)}%`
  return formatCount(item.value, locale.value)
}

async function handleRefresh() {
  if (refreshing.value) return
  refreshing.value = true
  try {
    await loadSummary(false)
    tableRef.value?.reload()
    message.success(t('blocks.dashboard.refreshed'))
  } finally {
    refreshing.value = false
  }
}

function applyKeyword() {
  const next = keyword.value.trim()
  if (tableParams.keyword === next) {
    tableRef.value?.reload()
    return
  }
  tableParams.keyword = next
}

function handleNav(key: string) {
  if (key === 'overview') return
  message.info(t('blocks.dashboard.navDemo', { name: t(`blocks.dashboard.nav.${key}`) }))
}

function handleNotifications() {
  message.info(t('blocks.dashboard.notificationsDemo'))
}

function handleViewAll() {
  message.info(t('blocks.dashboard.allDemo'))
}

function activityText(item: ActivityItem) {
  if (item.kind === 'order') {
    return t('blocks.dashboard.activity.order', {
      id: item.orderId ?? '',
      amount: formatCount(item.amount ?? 0, locale.value),
    })
  }
  if (item.kind === 'member') {
    return t('blocks.dashboard.activity.member', { name: item.customer ?? '' })
  }
  return t('blocks.dashboard.activity.alert', {
    product: t(`blocks.dashboard.product.${item.productKey ?? 'vase'}`),
    count: item.count ?? 0,
  })
}

function activityTime(minutes: number) {
  if (minutes < 60) return t('blocks.dashboard.timeAgo.minutes', { n: minutes })
  return t('blocks.dashboard.timeAgo.hours', { n: Math.floor(minutes / 60) })
}
</script>

<template>
  <div class="dash">
    <aside class="dash-side">
      <div class="dash-brand">
        <BrandMark :size="34" />
        <div class="dash-brand-text">
          <strong>Banmao</strong>
          <span class="bm-mono-label">OPS CONSOLE</span>
        </div>
      </div>

      <nav class="dash-nav">
        <button
          v-for="item in navItems"
          :key="item.key"
          type="button"
          class="dash-nav-item"
          :class="{ 'is-active': item.key === 'overview' }"
          @click="handleNav(item.key)"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path :d="item.icon" />
          </svg>
          <span>{{ t(`blocks.dashboard.nav.${item.key}`) }}</span>
          <i v-if="item.key === 'orders'" class="dash-nav-badge">12</i>
        </button>
      </nav>

      <div class="dash-side-card">
        <span class="bm-mono-label">DEMO DATA</span>
        <p>{{ t('blocks.dashboard.sideNote') }}</p>
      </div>

      <div class="dash-user">
        <span class="dash-avatar">{{ t('blocks.dashboard.profileInitial') }}</span>
        <div>
          <strong>{{ t('blocks.dashboard.profileName') }}</strong>
          <span>{{ t('blocks.dashboard.profileRole') }}</span>
        </div>
      </div>
    </aside>

    <div class="dash-main">
      <header class="dash-top">
        <div class="dash-crumbs">
          <span>Blocks</span>
          <i>/</i>
          <strong>Dashboard</strong>
        </div>
        <div class="dash-top-actions">
          <NInput
            v-model:value="keyword"
            class="dash-search"
            size="small"
            clearable
            :placeholder="t('blocks.dashboard.searchPlaceholder')"
            @keyup.enter="applyKeyword"
            @clear="applyKeyword"
          >
            <template #prefix>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
              >
                <circle cx="11" cy="11" r="6.5" />
                <path d="M20 20l-3.8-3.8" />
              </svg>
            </template>
          </NInput>
          <button
            type="button"
            class="dash-icon-btn"
            :title="t('blocks.dashboard.notifications')"
            :aria-label="t('blocks.dashboard.notifications')"
            @click="handleNotifications"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
            </svg>
            <i class="dash-dot" />
          </button>
          <span class="dash-avatar">{{ t('blocks.dashboard.profileInitial') }}</span>
        </div>
      </header>

      <main class="dash-content">
        <header class="dash-head">
          <div>
            <p class="bm-mono-label dash-kicker">DASHBOARD · OVERVIEW</p>
            <h1>{{ t('blocks.dashboard.title') }}</h1>
            <p class="dash-desc">{{ t('blocks.dashboard.desc') }}</p>
          </div>
          <div class="dash-head-actions">
            <span v-if="lastUpdated" class="dash-updated">
              {{ t('blocks.dashboard.updatedAt', { time: lastUpdated }) }}
            </span>
            <NRadioGroup v-model:value="range" size="small">
              <NRadioButton value="7d">{{ t('blocks.dashboard.range7d') }}</NRadioButton>
              <NRadioButton value="30d">{{ t('blocks.dashboard.range30d') }}</NRadioButton>
            </NRadioGroup>
            <NButton size="small" :loading="refreshing" @click="handleRefresh">
              <template #icon>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" />
                </svg>
              </template>
              {{ t('blocks.dashboard.refresh') }}
            </NButton>
          </div>
        </header>

        <section class="dash-stats">
          <NGrid cols="1 s:2 m:4" responsive="screen" :x-gap="14" :y-gap="14">
            <NGridItem v-for="card in statCards" :key="card.key">
              <article class="stat-card">
                <div class="stat-top">
                  <span class="stat-label">{{ t(`blocks.dashboard.stat.${card.key}`) }}</span>
                  <span
                    v-if="card.data"
                    class="stat-delta"
                    :class="card.data.delta >= 0 ? 'is-up' : 'is-down'"
                  >
                    {{ card.data.delta >= 0 ? '▲' : '▼' }}
                    {{ Math.abs(card.data.delta).toFixed(1) }}%
                  </span>
                </div>
                <NSkeleton
                  v-if="summaryLoading || !card.data"
                  text
                  style="width: 62%; height: 32px"
                />
                <template v-else>
                  <p class="stat-value">{{ formatStat(card.data) }}</p>
                  <div class="stat-bottom">
                    <span class="stat-spark">
                      <i
                        v-for="(height, index) in card.data.spark"
                        :key="index"
                        :style="{ height: `${height}%` }"
                      />
                    </span>
                    <span class="stat-note">{{ t('blocks.dashboard.vsPrev') }}</span>
                  </div>
                </template>
              </article>
            </NGridItem>
          </NGrid>
        </section>

        <section class="dash-charts">
          <article class="panel chart-panel">
            <header class="panel-head">
              <div>
                <h2>{{ t('blocks.dashboard.chartTrendTitle') }}</h2>
                <p>{{ t('blocks.dashboard.chartTrendDesc') }}</p>
              </div>
              <span class="bm-mono-label panel-tag">REVENUE</span>
            </header>
            <div class="chart-body">
              <NSkeleton v-if="summaryLoading || !summary" height="280px" :sharp="false" />
              <Chart
                v-else
                :data="trendData"
                :series-type="trendSeries"
                :x-axis="{ type: 'category' }"
                :y-axis="{ type: 'value' }"
                :legend="{ top: 0, right: 8 }"
                :grid="{ top: 40, bottom: 4 }"
                :height="280"
              />
            </div>
          </article>

          <article class="panel chart-panel">
            <header class="panel-head">
              <div>
                <h2>{{ t('blocks.dashboard.chartChannelTitle') }}</h2>
                <p>{{ t('blocks.dashboard.chartChannelDesc') }}</p>
              </div>
              <span class="bm-mono-label panel-tag">CHANNEL</span>
            </header>
            <div class="chart-body">
              <NSkeleton v-if="summaryLoading || !summary" height="280px" :sharp="false" />
              <Chart
                v-else
                :data="channelData"
                :series-type="channelSeries"
                :x-axis="{ type: 'value' }"
                :y-axis="{ type: 'category' }"
                :bar-width="14"
                :legend="{ show: false }"
                :grid="{ top: 12, bottom: 4 }"
                :height="280"
              />
            </div>
          </article>
        </section>

        <section class="dash-bottom">
          <div class="dash-table">
            <ProTable
              ref="tableRef"
              :title="t('blocks.dashboard.recentOrders')"
              :columns="columns"
              :request="requestOrders"
              :row-key="getRowKey"
              :pagination="pagination"
              :params="tableParams"
              :toolbar="toolbar"
              :search="searchConfig"
              column-storage-key="blocks-dashboard-orders"
            />
          </div>

          <div class="dash-side-stack">
            <article class="panel">
              <header class="panel-head">
                <div>
                  <h2>{{ t('blocks.dashboard.topProducts') }}</h2>
                  <p>{{ t('blocks.dashboard.productsDesc') }}</p>
                </div>
                <button type="button" class="panel-link" @click="handleViewAll">
                  {{ t('blocks.dashboard.viewAll') }}
                </button>
              </header>
              <ul v-if="!summaryLoading" class="product-list">
                <li v-for="(product, index) in products" :key="product.key">
                  <span class="product-rank bm-mono-label">
                    {{ String(index + 1).padStart(2, '0') }}
                  </span>
                  <div class="product-main">
                    <div class="product-line">
                      <span>{{ t(`blocks.dashboard.product.${product.key}`) }}</span>
                      <em>{{ t('blocks.dashboard.sales', { count: product.sales }) }}</em>
                    </div>
                    <span class="product-bar"><i :style="{ width: `${product.share}%` }" /></span>
                  </div>
                </li>
              </ul>
              <div v-else class="panel-skeleton">
                <NSkeleton v-for="index in 4" :key="index" text style="width: 100%" />
              </div>
            </article>

            <article class="panel">
              <header class="panel-head">
                <div>
                  <h2>{{ t('blocks.dashboard.activities') }}</h2>
                  <p>{{ t('blocks.dashboard.activitiesDesc') }}</p>
                </div>
                <span class="bm-mono-label panel-tag">LIVE</span>
              </header>
              <ul v-if="!summaryLoading" class="activity-list">
                <li v-for="item in activities" :key="item.id">
                  <span class="activity-dot" :class="`is-${item.kind}`" />
                  <div>
                    <p>{{ activityText(item) }}</p>
                    <span>{{ activityTime(item.minutes) }}</span>
                  </div>
                </li>
              </ul>
              <div v-else class="panel-skeleton">
                <NSkeleton v-for="index in 4" :key="index" text style="width: 100%" />
              </div>
            </article>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<style scoped>
.dash {
  display: flex;
  min-height: 100svh;
  background: var(--color-background);
  color: var(--color-foreground);
  font-size: 13px;
}

.dash-side {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  flex: 0 0 224px;
  gap: 22px;
  height: 100svh;
  padding: 20px 16px;
  border-right: 1px solid var(--color-divider);
  background: var(--color-surface);
}

.dash-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 6px;
}

.dash-brand-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.dash-brand-text strong {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.dash-brand-text span {
  color: var(--color-foreground-tertiary);
}

.dash-nav {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.dash-nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 10px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: var(--color-foreground-secondary);
  font-family: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.dash-nav-item:hover {
  background: var(--color-hover);
  color: var(--color-foreground);
}

.dash-nav-item.is-active {
  background: var(--color-selected);
  color: var(--color-primary);
  font-weight: 600;
}

.dash-nav-item svg {
  width: 17px;
  height: 17px;
}

.dash-nav-badge {
  margin-left: auto;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--color-primary);
  color: #fff;
  font-style: normal;
  font-size: 10.5px;
  font-weight: 600;
}

.dash-side-card {
  margin-top: auto;
  padding: 14px;
  border: 1px dashed var(--color-divider);
  border-radius: 12px;
  background: var(--color-background-secondary);
}

.dash-side-card span {
  color: var(--color-primary);
}

.dash-side-card p {
  margin: 8px 0 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--color-foreground-tertiary);
}

.dash-user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--color-divider);
}

.dash-user div {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.dash-user strong {
  font-size: 12.5px;
  font-weight: 600;
}

.dash-user span:last-child {
  font-size: 11px;
  color: var(--color-foreground-tertiary);
}

.dash-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-foreground);
  color: var(--color-background);
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.dash-main {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.dash-top {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  height: 60px;
  padding: 0 24px;
  border-bottom: 1px solid var(--color-divider);
  background: color-mix(in srgb, var(--color-surface) 88%, transparent);
  backdrop-filter: blur(10px);
}

.dash-crumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--color-foreground-tertiary);
}

.dash-crumbs i {
  font-style: normal;
  opacity: 0.6;
}

.dash-crumbs strong {
  color: var(--color-foreground);
  font-weight: 600;
}

.dash-top-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dash-search {
  width: 260px;
}

.dash-search :deep(svg) {
  width: 14px;
  height: 14px;
  color: var(--color-foreground-tertiary);
}

.dash-icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--color-divider);
  border-radius: 9px;
  background: transparent;
  color: var(--color-foreground-secondary);
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease;
}

.dash-icon-btn:hover {
  color: var(--color-primary);
  border-color: var(--color-primary);
}

.dash-icon-btn svg {
  width: 16px;
  height: 16px;
}

.dash-dot {
  position: absolute;
  top: 7px;
  right: 7px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-primary);
}

.dash-content {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 22px 24px 40px;
}

.dash-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
}

.dash-kicker {
  color: var(--color-primary);
}

.dash-head h1 {
  margin: 8px 0 0;
  font-family: var(--font-serif);
  font-size: 30px;
  font-weight: 400;
  letter-spacing: 0.01em;
}

.dash-desc {
  max-width: 560px;
  margin: 7px 0 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--color-foreground-secondary);
}

.dash-head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.dash-updated {
  font-size: 11.5px;
  color: var(--color-foreground-tertiary);
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 116px;
  padding: 15px 17px;
  border: 1px solid var(--color-divider);
  border-radius: 14px;
  background: var(--color-surface);
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.stat-label {
  font-size: 12px;
  color: var(--color-foreground-secondary);
}

.stat-delta {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
}

.stat-delta.is-up {
  color: var(--color-success);
}

.stat-delta.is-down {
  color: var(--color-danger);
}

.stat-value {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 26px;
  font-weight: 650;
  letter-spacing: -0.03em;
  line-height: 1.1;
}

.stat-bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
}

.stat-spark {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  width: 92px;
  height: 26px;
}

.stat-spark i {
  flex: 1;
  min-height: 3px;
  border-radius: 2px 2px 0 0;
  background: color-mix(in srgb, var(--color-primary) 58%, transparent);
}

.stat-note {
  font-size: 10.5px;
  color: var(--color-foreground-tertiary);
}

.dash-charts {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
  gap: 16px;
}

.panel {
  border: 1px solid var(--color-divider);
  border-radius: 14px;
  background: var(--color-surface);
}

.chart-panel {
  padding: 16px 18px 10px;
}

.panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 10px;
}

.panel-head h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.panel-head p {
  margin: 3px 0 0;
  font-size: 11.5px;
  color: var(--color-foreground-tertiary);
}

.panel-tag {
  color: var(--color-foreground-tertiary);
}

.panel-link {
  padding: 0;
  border: none;
  background: transparent;
  color: var(--color-primary);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.panel-link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.chart-body {
  min-height: 280px;
}

.dash-bottom {
  display: grid;
  grid-template-columns: minmax(0, 1.75fr) minmax(300px, 1fr);
  gap: 16px;
  align-items: start;
}

.dash-table {
  min-width: 0;
}

.dash-table :deep(.n-card) {
  border-radius: 14px;
}

.dash-side-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dash-side-stack .panel {
  padding: 16px 18px;
}

.product-list,
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
}

.product-list li {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-rank {
  color: var(--color-foreground-tertiary);
}

.product-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.product-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 12.5px;
}

.product-line em {
  font-style: normal;
  font-size: 11px;
  color: var(--color-foreground-tertiary);
}

.product-bar {
  display: block;
  height: 5px;
  border-radius: 999px;
  background: var(--color-fill);
  overflow: hidden;
}

.product-bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(
    90deg,
    var(--color-primary),
    color-mix(in srgb, var(--color-primary) 45%, var(--color-amber))
  );
}

.activity-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.activity-dot {
  width: 8px;
  height: 8px;
  margin-top: 5px;
  border-radius: 50%;
  flex-shrink: 0;
}

.activity-dot.is-order {
  background: var(--color-success);
}

.activity-dot.is-member {
  background: var(--color-info);
}

.activity-dot.is-alert {
  background: var(--color-warning);
}

.activity-list p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
}

.activity-list span {
  font-size: 10.5px;
  color: var(--color-foreground-tertiary);
}

.panel-skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}

@media (max-width: 1280px) {
  .dash-charts,
  .dash-bottom {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 1024px) {
  .dash-side {
    display: none;
  }

  .dash-search {
    width: 200px;
  }
}

@media (max-width: 760px) {
  .dash-top {
    padding: 0 16px;
  }

  .dash-content {
    padding: 18px 16px 32px;
  }

  .dash-search {
    display: none;
  }

  .dash-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .dash-head-actions {
    flex-wrap: wrap;
  }

  .dash-updated {
    width: 100%;
  }
}
</style>
