<script setup lang="tsx">
import { ProList } from '@banmao/procomponent'
import { NFlex, NSwitch, NTag } from 'naive-ui'
import { computed, ref } from 'vue'

interface Approval {
  id: number
  title: string
  status: 'waiting' | 'passed'
}

const source: Approval[] = [
  { id: 1, title: '差旅报销 · 成都出差', status: 'waiting' },
  { id: 2, title: '采购申请 · 显示器 ×2', status: 'waiting' },
  { id: 3, title: '用印申请 · 合作协议', status: 'passed' },
]

const loading = ref(false)
const empty = ref(false)
const data = computed(() => (empty.value ? [] : source))

function renderItem(item: Approval) {
  return (
    <div class="flex items-center justify-between gap-4">
      <span>{item.title}</span>
      <NTag size="small" type={item.status === 'waiting' ? 'warning' : 'success'}>
        {item.status === 'waiting' ? '待审批' : '已通过'}
      </NTag>
    </div>
  )
}
</script>

<template>
  <div>
    <NFlex align="center" :size="24" class="mb-4">
      <NSwitch v-model:value="loading">
        <template #checked>
          加载中
        </template>
        <template #unchecked>
          已加载
        </template>
      </NSwitch>
      <NSwitch v-model:value="empty">
        <template #checked>
          空数据
        </template>
        <template #unchecked>
          有数据
        </template>
      </NSwitch>
    </NFlex>
    <ProList
      :data="data"
      :loading="loading"
      :pagination="false"
      :render-item="renderItem"
      bordered
      empty-text="暂无审批记录"
    />
  </div>
</template>
