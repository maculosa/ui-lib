<script setup lang="tsx">
import { ProTree } from '@banmao/procomponent'
import type { TreeOption } from 'naive-ui'
import { NButton, NTag } from 'naive-ui'
import { h, ref } from 'vue'

const data = ref<TreeOption[]>([
  {
    key: 'campaign',
    label: '双十一会场',
    children: [
      { key: 'campaign-banner', label: '主会场 Banner' },
      { key: 'campaign-floor', label: '楼层模块' },
    ],
  },
  {
    key: 'content',
    label: '内容运营',
    children: [
      { key: 'content-article', label: '种草文章' },
      { key: 'content-video', label: '短视频脚本' },
    ],
  },
])

const lastAction = ref('')

function removeNode(nodes: TreeOption[], key: string | number): TreeOption[] {
  return nodes
    .filter(node => node.key !== key)
    .map(node => (Array.isArray(node.children)
      ? { ...node, children: removeNode(node.children, key) }
      : node))
}

function renderActions(option: TreeOption) {
  return [
    h(
      NButton,
      {
        size: 'tiny',
        text: true,
        type: 'primary',
        onClick: (event: MouseEvent) => {
          event.stopPropagation()
          lastAction.value = `编辑「${option.label}」`
        },
      },
      () => '编辑',
    ),
    h(
      NButton,
      {
        size: 'tiny',
        text: true,
        type: 'error',
        onClick: (event: MouseEvent) => {
          event.stopPropagation()
          data.value = removeNode(data.value, option.key as string | number)
          lastAction.value = `删除「${option.label}」`
        },
      },
      () => '删除',
    ),
  ]
}
</script>

<template>
  <ProTree
    :data="data"
    :node-actions="renderActions"
    title="素材分组"
    bordered
    block-line
    default-expand-all
  >
    <template #extra>
      <NTag v-if="lastAction" size="small" type="success">
        {{ lastAction }}
      </NTag>
      <NTag v-else size="small">
        悬停节点显示操作
      </NTag>
    </template>
  </ProTree>
</template>
