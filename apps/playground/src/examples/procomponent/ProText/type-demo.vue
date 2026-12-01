<script setup lang="ts">
import { ProText } from '@banmao/procomponent'
import type { ProTextType } from '@banmao/procomponent'

const types: Array<{ type: ProTextType; label: string }> = [
  { type: 'default', label: '默认' },
  { type: 'info', label: '信息' },
  { type: 'success', label: '成功' },
  { type: 'warning', label: '警告' },
  { type: 'error', label: '错误' },
]
</script>

<template>
  <div style="display: grid; gap: 8px;">
    <ProText
      v-for="item in types"
      :key="item.type"
      :text="`${item.label}状态的文本`"
      :type="item.type"
    />
  </div>
</template>
