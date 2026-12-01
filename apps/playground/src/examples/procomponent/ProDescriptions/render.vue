<script setup lang="tsx">
import { ProDescriptions, type ProDescriptionsColumn } from '@banmao/procomponent'
import { NTag } from 'naive-ui'

const data = {
  name: 'ProDescriptions',
  status: 'online',
  owner: 'banmao',
  updatedAt: '2026-11-30 10:24',
  homepage: 'https://banmao.example.com',
}

const statusMap = {
  online: { type: 'success', text: '已上线' },
  beta: { type: 'warning', text: '灰度中' },
  offline: { type: 'default', text: '已下线' },
} as const

const columns: ProDescriptionsColumn[] = [
  { title: '组件', key: 'name' },
  {
    title: '状态',
    key: 'status',
    render(value) {
      const status = statusMap[value as keyof typeof statusMap] ?? { type: 'default', text: String(value) }
      return <NTag size="small" type={status.type}>{status.text}</NTag>
    },
  },
  { title: '维护者', key: 'owner' },
  { title: '更新时间', key: 'updatedAt' },
  {
    title: '主页',
    key: 'homepage',
    span: 2,
    render(value) {
      return (
        <a class="pro-desc-link" href={value} target="_blank" rel="noopener">
          {value}
        </a>
      )
    },
  },
]
</script>

<template>
  <ProDescriptions title="组件信息" :column="2" bordered :columns="columns" :data="data" />
</template>

<style scoped>
.pro-desc-link {
  color: var(--color-primary);
  text-decoration: none;
}
.pro-desc-link:hover {
  text-decoration: underline;
}
</style>
