<script setup lang="ts">
import { ProText } from '@banmao/procomponent'
</script>

<template>
  <div style="display: grid; gap: 8px;">
    <ProText text="斑马 ProText：把文本展示与复制收进一个组件" />
    <ProText text="开启 copyable 后，点击文本右侧的图标即可复制" copyable />
  </div>
</template>
