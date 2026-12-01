<script setup lang="ts">
import { ref } from 'vue'
import { NSwitch } from 'naive-ui'
import { Watermark } from '@banmao/procomponent'

const fullscreen = ref(false)
</script>

<template>
  <div class="wm-full-demo">
    <label class="wm-toggle">
      <NSwitch v-model:value="fullscreen" />
      <span>全屏水印 {{ fullscreen ? '已开启' : '已关闭' }}</span>
    </label>

    <Watermark
      :fullscreen="fullscreen"
      text="banmao"
      color="rgba(20, 19, 16, 0.06)"
      :rotate="-22"
      :gap="120"
    >
      <div class="wm-stage">
        <p class="wm-stage-title">后台首页</p>
        <p class="wm-stage-line">开启全屏后，水印覆盖整个视口，适合登录后的全局保护。</p>
        <p class="wm-stage-line">关闭后恢复为局部覆盖，仅作用于下方内容区域。</p>
      </div>
    </Watermark>
  </div>
</template>

<style scoped>
.wm-full-demo {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.wm-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #4a463c;
}
.wm-stage {
  height: 120px;
  padding: 18px 20px;
  border-radius: 10px;
  background-color: #fff;
  border: 1px solid #e7e2d6;
}
.wm-stage-title {
  margin: 0 0 10px;
  font-size: 15px;
  font-weight: 600;
  color: #141310;
}
.wm-stage-line {
  margin: 0 0 6px;
  font-size: 13px;
  color: #4a463c;
}
</style>
