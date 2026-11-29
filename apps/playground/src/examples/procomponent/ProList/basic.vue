<script setup lang="tsx">
import { ProList } from '@banmao/procomponent'
import { NButton, NTag } from 'naive-ui'
import { ref } from 'vue'

interface Member {
  id: number
  name: string
  email: string
  status: 'active' | 'paused'
}

const data = ref<Member[]>(
  Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    name: ['林晓', '陈默', '周然', '许一'][i % 4] + (i > 3 ? `${i + 1}` : ''),
    email: `member${i + 1}@banmao.dev`,
    status: i % 3 === 0 ? 'paused' : 'active',
  })),
)

const pagination = ref({
  page: 1,
  pageSize: 5,
  pageSizes: [5, 10, 20],
  showSizePicker: true,
})

function renderItem(item: Member) {
  return (
    <div class="flex items-center justify-between gap-4">
      <div class="min-w-0">
        <div class="font-medium">{item.name}</div>
        <div class="truncate text-xs opacity-60">{item.email}</div>
      </div>
      <NTag size="small" type={item.status === 'active' ? 'success' : 'default'}>
        {item.status === 'active' ? '在线' : '停用'}
      </NTag>
    </div>
  )
}
</script>

<template>
  <ProList
    :data="data"
    :pagination="pagination"
    :render-item="renderItem"
    title="团队成员"
    bordered
    hoverable
    @page-change="page => (pagination.page = page)"
    @page-size-change="(size) => {
      pagination.pageSize = size
      pagination.page = 1
    }"
  >
    <template #extra>
      <NButton size="small" type="primary">
        邀请成员
      </NButton>
    </template>
  </ProList>
</template>
