<route lang="yaml">
meta:
  layout: default
  hideToc: true
</route>


<script setup lang="ts">
import { Pie, Pie3D } from '@banmao/datav'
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

const variants = computed(() => [
  { key: 'pie', label: t('datav.pieVariantBasic'), note: 'PIE · INSIDE LABEL' },
  { key: 'doughnut', label: t('datav.pieVariantDoughnut'), note: 'DOUGHNUT · CENTER LABEL' },
  { key: 'corner', label: t('datav.pieVariantCorner'), note: 'DOUGHNUT · ROUNDED' },
  { key: 'half', label: t('datav.pieVariantHalf'), note: 'HALF DOUGHNUT' },
  { key: 'rose-doughnut', label: t('datav.pieVariantRoseDoughnut'), note: 'ROSE · PAD ANGLE' },
  { key: 'rose', label: t('datav.pieVariantRose'), note: 'ROSE PIE · OUTSIDE' },
  { key: '3d', label: t('datav.pieVariant3d'), note: 'PIE 3D · WEBGL' },
].map(item => ({ ...item, code: buildPieSource(item.key) })))

function buildPieSource(key: string) {
  const component = key === '3d' ? 'Pie3D' : 'Pie'
  const props: Record<string, string[]> = {
    pie: [
      `:title="{ text: 'Pie' }"`,
      ':legend="{ show: false }"',
      'label',
      'label-position="inside"',
    ],
    doughnut: [
      `:title="{ text: 'Doughnut Pie' }"`,
      ':legend="{ show: false }"',
      'type="doughnut"',
      'label-position="center"',
    ],
    corner: [
      `:title="{ text: 'Rounded Doughnut' }"`,
      ':legend="{ show: false }"',
      'type="doughnut"',
      'corner',
      'label',
    ],
    half: [
      `:title="{ text: 'Half Doughnut' }"`,
      `:legend="{ top: 'bottom' }"`,
      'type="doughnut"',
      'corner',
      'half',
      'label',
      'label-position="inside"',
    ],
    'rose-doughnut': [
      `:title="{ text: 'Rose Doughnut' }"`,
      `:legend="{ top: 'bottom' }"`,
      'type="doughnut"',
      'min-radius="5%"',
      'max-radius="50%"',
      ':pad-angle="1"',
      'rose',
      'corner',
      'label',
      'label-position="outside"',
    ],
    rose: [
      `:title="{ text: 'Rose Pie' }"`,
      `:legend="{ top: 'bottom' }"`,
      'type="pie"',
      'rose',
      'label',
      'label-position="outside"',
    ],
    '3d': [
      `:title="{ text: 'Pie 3D' }"`,
      `:legend="{ top: 'bottom' }"`,
      'type="pie"',
      'rose',
      'label',
      'label-position="outside"',
    ],
  }

  return buildDemoSource({
    component,
    imports: [
      `import { computed, onMounted, ref } from 'vue'`,
      `import { NSkeleton } from 'naive-ui'`,
      `import { t } from '@/locales'`,
      `import { fetchDemoData } from '@/utils/demoData'`,
    ],
    constants: dataSourceSnippet,
    before: ['<NSkeleton v-if="loading" height="300px" :sharp="false" />'],
    props: ['v-else', ':data="data"', ...props[key]],
  })
}
</script>

<template>
  <div class="datav-sub">
    <header class="sub-head">
      <p class="bm-mono-label sub-kicker">DATAV · PIE FAMILY</p>
      <h1 class="sub-title">{{ t('datav.pieTitle') }}</h1>
      <p class="sub-desc">
        {{ t('datav.pieDesc') }}
      </p>
    </header>

    <div class="pie-grid">
      <figure v-for="v in variants" :key="v.key" class="pie-card bm-corner-marks">
        <div class="chart-paper">
          <NSkeleton v-if="loading" height="100%" :sharp="false" />
          <template v-else>
            <Pie
              v-if="v.key === 'pie'"
              :title="{ text: 'Pie' }"
              :data="data"
              :legend="{ show: false }"
              label
              label-position="inside"
            />
            <Pie
              v-else-if="v.key === 'doughnut'"
              :title="{ text: 'Doughnut Pie' }"
              :data="data"
              :legend="{ show: false }"
              type="doughnut"
              label-position="center"
            />
            <Pie
              v-else-if="v.key === 'corner'"
              :title="{ text: 'Rounded Doughnut' }"
              :data="data"
              :legend="{ show: false }"
              type="doughnut"
              corner
              label
            />
            <Pie
              v-else-if="v.key === 'half'"
              :title="{ text: 'Half Doughnut' }"
              :data="data"
              :legend="{ top: 'bottom' }"
              type="doughnut"
              corner
              half
              label
              label-position="inside"
            />
            <Pie
              v-else-if="v.key === 'rose-doughnut'"
              :title="{ text: 'Rose Doughnut' }"
              :data="data"
              :legend="{ top: 'bottom' }"
              type="doughnut"
              min-radius="5%"
              max-radius="50%"
              :pad-angle="1"
              rose
              corner
              label
              label-position="outside"
            />
            <Pie
              v-else-if="v.key === 'rose'"
              :title="{ text: 'Rose Pie' }"
              :data="data"
              :legend="{ top: 'bottom' }"
              type="pie"
              rose
              label
              label-position="outside"
            />
            <Pie3D
              v-else
              :title="{ text: 'Pie 3D' }"
              :data="data"
              :legend="{ top: 'bottom' }"
              type="pie"
              rose
              label
              label-position="outside"
            />
          </template>
        </div>
        <figcaption class="pie-caption">
          <div class="pie-caption-main">
            <span class="pie-name">{{ v.label }}</span>
            <span class="bm-mono-label pie-note">{{ v.note }}</span>
          </div>
          <DemoSource :code="v.code" />
        </figcaption>
      </figure>
    </div>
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

.pie-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.pie-card {
  position: relative;
  margin: 0;
  border: 1px solid var(--color-divider);
  border-radius: 14px;
  background: var(--color-surface);
  overflow: hidden;
  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
}

.pie-card:hover {
  border-color: var(--color-primary);
  box-shadow: 0 14px 34px -18px var(--color-shadow);
  transform: translateY(-2px);
}

/* Pie / Pie3D force ECharts light theme, keep a light stage in both modes */
.chart-paper {
  height: 300px;
  background: #fbfaf6;
  border-bottom: 1px solid #dfdacc;
}

.pie-caption {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 13px 16px 16px;
}

.pie-caption-main {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.pie-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-foreground);
}

.pie-note {
  color: var(--color-foreground-tertiary);
}

@media (max-width: 900px) {
  .pie-grid {
    grid-template-columns: 1fr;
  }

  .sub-title {
    font-size: 28px;
  }
}
</style>
