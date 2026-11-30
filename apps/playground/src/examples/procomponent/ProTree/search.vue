<script setup lang="ts">
import { ProTree } from '@banmao/procomponent'
import type { TreeOption } from 'naive-ui'

const data: TreeOption[] = [
  {
    key: 'platform',
    label: '平台研发部',
    children: [
      { key: 'platform-web', label: '前端架构组' },
      { key: 'platform-server', label: '服务端架构组' },
      {
        key: 'platform-data',
        label: '数据平台组',
        children: [
          { key: 'platform-data-bi', label: 'BI 报表' },
          { key: 'platform-data-etl', label: 'ETL 清洗' },
        ],
      },
    ],
  },
  {
    key: 'product',
    label: '产品设计部',
    children: [
      { key: 'product-ux', label: '交互设计组' },
      { key: 'product-ui', label: '视觉设计组' },
    ],
  },
  {
    key: 'growth',
    label: '增长运营部',
    children: [
      { key: 'growth-content', label: '内容运营组' },
      { key: 'growth-channel', label: '渠道投放组' },
    ],
  },
]
</script>

<template>
  <ProTree
    :data="data"
    title="搜索节点"
    bordered
    searchable
    show-toolbar
    search-placeholder="试试输入「设计」或「数据」"
  />
</template>
