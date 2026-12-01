<script setup lang="ts">
import { ref } from 'vue'
import { NColorPicker, NSlider } from 'naive-ui'
import { Watermark } from '@banmao/procomponent'

const fontSize = ref(18)
const rotate = ref(-22)
const gap = ref(80)
const color = ref('rgba(20, 19, 16, 0.12)')
</script>

<template>
  <div class="wm-demo">
    <Watermark
      text="banmao · 内部资料"
      :font-size="fontSize"
      :rotate="rotate"
      :gap="gap"
      :color="color"
    >
      <div class="wm-card">
        <p class="wm-card-title">订单详情</p>
        <p class="wm-card-line">订单号 BM-20261201-0012</p>
        <p class="wm-card-line">金额 ¥8,640.00 · 联系人 李雷</p>
        <p class="wm-card-line">地址 上海市浦东新区世纪大道 100 号</p>
      </div>
    </Watermark>

    <div class="wm-panel">
      <div class="wm-row">
        <span class="wm-label">字号</span>
        <NSlider v-model:value="fontSize" :min="12" :max="36" :step="1" style="flex: 1" />
        <span class="wm-val">{{ fontSize }}px</span>
      </div>
      <div class="wm-row">
        <span class="wm-label">旋转</span>
        <NSlider v-model:value="rotate" :min="-90" :max="90" :step="1" style="flex: 1" />
        <span class="wm-val">{{ rotate }}°</span>
      </div>
      <div class="wm-row">
        <span class="wm-label">间距</span>
        <NSlider v-model:value="gap" :min="20" :max="200" :step="2" style="flex: 1" />
        <span class="wm-val">{{ gap }}px</span>
      </div>
      <div class="wm-row">
        <span class="wm-label">颜色</span>
        <NColorPicker v-model:value="color" :show-alpha="true" size="small" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.wm-demo {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.wm-card {
  height: 180px;
  padding: 18px 20px;
  border-radius: 10px;
  background-color: #fff;
  border: 1px solid #e7e2d6;
}
.wm-card-title {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 600;
  color: #141310;
}
.wm-card-line {
  margin: 0 0 6px;
  font-size: 13px;
  color: #4a463c;
}
.wm-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 10px;
  background-color: #faf8f2;
  border: 1px solid #e7e2d6;
}
.wm-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.wm-label {
  width: 40px;
  flex-shrink: 0;
  font-size: 13px;
  color: #4a463c;
}
.wm-val {
  width: 52px;
  flex-shrink: 0;
  text-align: right;
  font-size: 12px;
  color: #9a958a;
  font-variant-numeric: tabular-nums;
}
</style>
