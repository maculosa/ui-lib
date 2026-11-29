<script setup lang="tsx">
import { ProList, type ProListInstance, type ProListRequestParams } from '@banmao/procomponent'
import { NButton, NTag } from 'naive-ui'
import { ref } from 'vue'

interface Ticket {
  id: number
  title: string
  owner: string
  status: 'pending' | 'doing' | 'done'
}

const owners = ['林晓', '陈默', '周然', '许一']
const statuses: Ticket['status'][] = ['pending', 'doing', 'done']
const statusText = { pending: '待处理', doing: '处理中', done: '已完成' }
const statusType = { pending: 'warning', doing: 'info', done: 'success' } as const

const pagination = { pageSize: 5 }
const listRef = ref<ProListInstance | null>(null)

async function fetchTickets({ current, pageSize }: ProListRequestParams) {
  await new Promise(resolve => setTimeout(resolve, 600))
  const total = 23
  const start = (current - 1) * pageSize
  const count = Math.max(0, Math.min(pageSize, total - start))
  const data: Ticket[] = Array.from({ length: count }, (_, i) => {
    const id = start + i + 1
    return {
      id,
      title: `工单 #${String(id).padStart(4, '0')}`,
      owner: owners[id % owners.length],
      status: statuses[id % statuses.length],
    }
  })
  return { data, total }
}

function renderItem(item: Ticket) {
  return (
    <div class="flex items-center justify-between gap-4">
      <div class="min-w-0">
        <div class="font-medium">{item.title}</div>
        <div class="text-xs opacity-60">负责人：{item.owner}</div>
      </div>
      <NTag size="small" type={statusType[item.status]}>
        {statusText[item.status]}
      </NTag>
    </div>
  )
}
</script>

<template>
  <ProList
    ref="listRef"
    title="工单列表"
    bordered
    hoverable
    :request="fetchTickets"
    :pagination="pagination"
    :render-item="renderItem"
  >
    <template #extra>
      <NButton size="small" @click="listRef?.reload()">
        重新加载
      </NButton>
    </template>
  </ProList>
</template>
