<script setup lang="ts">
import { ProTree } from '@banmao/procomponent'
import type { TreeOption } from 'naive-ui'
import { NButton, NSwitch } from 'naive-ui'
import { ref } from 'vue'

const template: TreeOption[] = [
  {
    key: 'inbox',
    label: '待办事项',
    children: [
      { key: 'inbox-review', label: '待审核 3 条' },
      { key: 'inbox-publish', label: '待发布 1 条' },
    ],
  },
  { key: 'archive', label: '已归档' },
]

const loading = ref(false)
const data = ref<TreeOption[]>([])
let restored = false

function toggleData() {
  if (data.value.length) {
    data.value = []
    return
  }
  data.value = template
  restored = true
}

function toggleLoading(value: boolean) {
  loading.value = value
  if (value && !restored) {
    window.setTimeout(() => {
      loading.value = false
      data.value = template
      restored = true
    }, 1200)
  }
}
</script>

<template>
  <div class="mb-3 flex flex-wrap items-center gap-4 text-sm">
    <label class="flex items-center gap-2">
      <NSwitch :value="loading" @update:value="toggleLoading" />
      模拟加载
    </label>
    <NButton size="small" @click="toggleData">
      {{ data.length ? '清空数据' : '恢复数据' }}
    </NButton>
  </div>
  <ProTree
    :data="data"
    :loading="loading"
    title="任务树"
    bordered
    empty-text="当前没有待办任务"
    default-expand-all
  />
</template>
