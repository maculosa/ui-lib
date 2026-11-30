<script setup lang="ts">
import { ProTree } from '@banmao/procomponent'
import type { TreeOption } from 'naive-ui'
import { ref } from 'vue'

const data: TreeOption[] = [
  {
    key: 'design',
    label: '设计中心',
    children: [
      { key: 'design-ui', label: 'UI 设计' },
      { key: 'design-ux', label: '体验设计' },
    ],
  },
  {
    key: 'engineering',
    label: '研发中心',
    children: [
      {
        key: 'fe',
        label: '前端组',
        children: [
          { key: 'fe-web', label: 'Web 平台' },
          { key: 'fe-mobile', label: '移动端' },
        ],
      },
      { key: 'be', label: '服务端组' },
    ],
  },
  { key: 'operation', label: '运营中心' },
]

const selectedKeys = ref<Array<string | number>>(['fe-web'])
</script>

<template>
  <ProTree
    v-model:selected-keys="selectedKeys"
    :data="data"
    title="组织结构"
    show-toolbar
    bordered
    block-line
    :default-expanded-keys="['engineering', 'fe']"
  />
</template>
