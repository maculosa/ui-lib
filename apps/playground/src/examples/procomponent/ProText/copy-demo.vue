<script setup lang="ts">
import { ProText } from '@banmao/procomponent'
import { ref } from 'vue'

const lastCopied = ref('')
</script>

<template>
  <div style="display: grid; gap: 8px;">
    <ProText text="BM-20261201-001" copyable @copy="lastCopied = $event" />
    <p style="margin: 0; font-size: 13px; color: #666;">
      最近一次复制：{{ lastCopied || '暂无' }}
    </p>
  </div>
</template>
