<script setup lang="ts">
import { NaiveProvider } from '@banmao/procomponent'
</script>

<template>
  <NaiveProvider>
    <div class="np-panel">
      <p class="np-title">已在 NaiveProvider 内</p>
      <p class="np-desc">
        子树中的组件可以直接调用 useMessage / useDialog / useNotification /
        useLoadingBar，无需再逐层手写 Provider。
      </p>
      <NSpace>
        <NTag type="success" :bordered="false">config</NTag>
        <NTag type="info" :bordered="false">message</NTag>
        <NTag type="warning" :bordered="false">dialog</NTag>
        <NTag :bordered="false">notification</NTag>
        <NTag :bordered="false">loading-bar</NTag>
      </NSpace>
    </div>
  </NaiveProvider>
</template>

<style scoped>
.np-panel {
  padding: 20px;
  border-radius: 10px;
  border: 1px solid var(--color-divider);
  background: var(--color-surface);
}
.np-title {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-foreground);
}
.np-desc {
  margin: 0 0 16px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--color-foreground-tertiary);
}
</style>
