<route lang="yaml">
meta:
  layout: default
  hideToc: true
</route>


<script setup lang="ts">
import { CircleBar } from '@banmao/datav'
import { computed, onMounted, ref } from 'vue'
import { NSkeleton } from 'naive-ui'
import { t } from '@/locales'
import DemoSource from '@/components/DemoSource/index.vue'
import { buildDemoSource, toJs } from '@/utils/source'
import { fetchDemoData } from '@/utils/demoData'

type BrandKey = 'xiaomi' | 'huawei' | 'apple' | 'oppo' | 'vivo'

interface BrandDatum {
  brand: BrandKey
  value: number
}

const seedData: BrandDatum[] = [
  { brand: 'xiaomi', value: 100 },
  { brand: 'huawei', value: 200 },
  { brand: 'apple', value: 300 },
  { brand: 'oppo', value: 400 },
  { brand: 'vivo', value: 500 },
]

const brandNameMap = computed<Record<BrandKey, string>>(() => ({
  xiaomi: t('datav.brandXiaomi'),
  huawei: t('datav.brandHuawei'),
  apple: t('datav.brandApple'),
  oppo: 'OPPO',
  vivo: 'vivo',
}))

const rawData = ref<BrandDatum[]>([])
const loading = ref(true)

const data = computed(() =>
  rawData.value.map(item => ({
    name: brandNameMap.value[item.brand],
    value: item.value,
  })),
)

onMounted(async () => {
  try {
    rawData.value = await fetchDemoData(() => seedData.map(item => ({ ...item })))
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
})

const dataSourceSnippet = `const brandNames = computed(() => ({
  xiaomi: t('datav.brandXiaomi'),
  huawei: t('datav.brandHuawei'),
  apple: t('datav.brandApple'),
  oppo: 'OPPO',
  vivo: 'vivo',
}))

const rawData = ref([])
const loading = ref(true)

const data = computed(() =>
  rawData.value.map(item => ({
    name: brandNames.value[item.brand],
    value: item.value,
  })),
)

onMounted(async () => {
  rawData.value = await fetchDemoData(() => ${toJs(seedData)})
  loading.value = false
})`

const chartSource = computed(() =>
  buildDemoSource({
    component: 'CircleBar',
    imports: [
      `import { computed, onMounted, ref } from 'vue'`,
      `import { NSkeleton } from 'naive-ui'`,
      `import { t } from '@/locales'`,
      `import { fetchDemoData } from '@/utils/demoData'`,
    ],
    constants: dataSourceSnippet,
    before: ['<NSkeleton v-if="loading" height="560px" :sharp="false" />'],
    props: [
      'v-else',
      ':title="{ text: \'3D Circle Bar\' }"',
      ':data="data"',
      ':legend="{ show: false }"',
      ':x-axis="{ type: \'category\' }"',
      ':y-axis="{ type: \'value\' }"',
    ],
  }),
)
</script>

<template>
  <div class="datav-sub">
    <header class="sub-head">
      <p class="bm-mono-label sub-kicker">DATAV · 3D SERIES</p>
      <h1 class="sub-title">{{ t('datav.circleBarTitle') }}</h1>
      <p class="sub-desc">
        {{ t('datav.circleBarDesc') }}
      </p>
    </header>

    <figure class="chart-card bm-corner-marks">
      <div class="chart-card-head">
        <span class="bm-mono-label">FIG.03 — CIRCLE BAR</span>
        <span class="bm-mono-label chart-readout">CANVAS · {{ data.length }} SERIES</span>
      </div>
      <div class="chart-paper">
        <NSkeleton v-if="loading" height="100%" :sharp="false" />
        <CircleBar
          v-else
          :title="{ text: '3D Circle Bar' }"
          :data="data"
          :legend="{ show: false }"
          :xAxis="{ type: 'category' }"
          :yAxis="{ type: 'value' }"
        />
      </div>
      <figcaption class="chart-note">
        <p class="chart-note-text">{{ t('datav.circleBarNote') }}</p>
        <DemoSource :code="chartSource" />
      </figcaption>
    </figure>
  </div>
</template>

<style scoped>
.datav-sub {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.sub-kicker {
  color: var(--color-primary);
}

.sub-title {
  margin: 10px 0 12px;
  font-family: var(--font-serif);
  font-size: 34px;
  font-weight: 400;
  letter-spacing: 0.01em;
  color: var(--color-foreground);
}

.sub-desc {
  max-width: 640px;
  margin: 0;
  font-size: 14px;
  line-height: 1.85;
  color: var(--color-foreground-secondary);
}

.chart-card {
  position: relative;
  margin: 0;
  border: 1px solid var(--color-divider);
  border-radius: 14px;
  background: var(--color-surface);
  overflow: hidden;
}

.chart-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 16px;
  border-bottom: 1px dashed var(--color-divider);
  color: var(--color-foreground-secondary);
}

.chart-readout {
  color: var(--color-primary);
}

/* CircleBar forces ECharts light theme, keep a light stage in both modes */
.chart-paper {
  height: 560px;
  background: #fbfaf6;
}

.chart-note {
  padding: 12px 16px 16px;
  border-top: 1px solid var(--color-divider);
}

.chart-note-text {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--color-foreground-tertiary);
}

@media (max-width: 640px) {
  .sub-title {
    font-size: 28px;
  }

  .chart-paper {
    height: 420px;
  }
}
</style>
