<script setup lang="ts">
import { ProTree } from '@banmao/procomponent'
import type { TreeOption } from 'naive-ui'
import { NButton, NTag } from 'naive-ui'
import { computed, ref } from 'vue'

const data: TreeOption[] = [
  {
    key: 'user',
    label: '用户管理',
    children: [
      { key: 'user-read', label: '查看用户' },
      { key: 'user-write', label: '编辑用户' },
      { key: 'user-delete', label: '删除用户' },
    ],
  },
  {
    key: 'order',
    label: '订单管理',
    children: [
      { key: 'order-read', label: '查看订单' },
      { key: 'order-export', label: '导出订单' },
    ],
  },
  {
    key: 'system',
    label: '系统设置',
    children: [
      { key: 'system-role', label: '角色配置' },
      { key: 'system-log', label: '操作日志' },
    ],
  },
]

const checkedKeys = ref<Array<string | number>>(['user-read', 'order-read'])

const labelMap = computed(() => {
  const map = new Map<string | number, string>()
  const walk = (nodes: TreeOption[]) => {
    nodes.forEach((node) => {
      if (node.key !== undefined) map.set(node.key, String(node.label ?? node.key))
      if (Array.isArray(node.children)) walk(node.children)
    })
  }
  walk(data)
  return map
})

const checkedLabels = computed(() =>
  checkedKeys.value.map(key => labelMap.value.get(key) ?? String(key)),
)
</script>

<template>
  <ProTree
    v-model:checked-keys="checkedKeys"
    :data="data"
    title="角色权限"
    bordered
    block-line
    checkable
    cascade
    default-expand-all
  >
    <template #extra>
      <NTag size="small" type="info">
        已选 {{ checkedKeys.length }} 项
      </NTag>
      <NButton size="small" quaternary @click="checkedKeys = []">
        清空
      </NButton>
    </template>
  </ProTree>
  <div class="mt-3 flex flex-wrap gap-2">
    <NTag v-for="label in checkedLabels" :key="label" size="small" round>
      {{ label }}
    </NTag>
    <span v-if="!checkedLabels.length" class="text-xs opacity-60">暂未勾选任何权限</span>
  </div>
</template>
