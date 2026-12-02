<script setup lang="ts">
import { ref } from 'vue'
import { NButton } from 'naive-ui'
import { Tour } from '@banmao/procomponent'

const open = ref(false)
const createRef = ref<HTMLElement | null>(null)
const filterRef = ref<HTMLElement | null>(null)
const tableRef = ref<HTMLElement | null>(null)

const steps = [
  {
    title: '新建数据',
    description: '从这里创建一条新的记录。',
    target: () => createRef.value,
  },
  {
    title: '快速筛选',
    description: '按条件过滤当前列表，缩小数据范围。',
    target: () => filterRef.value,
  },
  {
    title: '数据区域',
    description: '这里展示主要的表格 / 列表内容。',
    target: () => tableRef.value,
  },
]
</script>

<template>
  <div class="tour-demo">
    <div class="tour-demo__bar">
      <span ref="createRef" class="tour-demo__anchor">
        <NButton size="small" type="primary">新建</NButton>
      </span>
      <span ref="filterRef" class="tour-demo__anchor">
        <NButton size="small">筛选</NButton>
      </span>
      <NButton size="small" type="primary" secondary @click="open = true">
        开始引导
      </NButton>
    </div>
    <div ref="tableRef" class="tour-demo__table">数据区域</div>
    <Tour v-model:open="open" :steps="steps" />
  </div>
</template>

<style scoped>
.tour-demo {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.tour-demo__bar {
  display: flex;
  align-items: center;
  gap: 10px;
}
.tour-demo__anchor {
  display: inline-flex;
}
.tour-demo__table {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 160px;
  border: 1px dashed var(--color-divider);
  border-radius: 10px;
  background: var(--color-fill);
  color: var(--color-foreground-secondary);
  font-size: 13px;
}
</style>
