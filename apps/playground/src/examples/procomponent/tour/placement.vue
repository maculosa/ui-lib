<script setup lang="ts">
import { ref } from 'vue'
import { NButton, NCheckbox } from 'naive-ui'
import { Tour } from '@banmao/procomponent'
import type { TourStep } from '@banmao/procomponent'

const open = ref(false)
const maskClosable = ref(true)
const closeable = ref(true)

const topRef = ref<HTMLElement | null>(null)
const rightRef = ref<HTMLElement | null>(null)
const bottomRef = ref<HTMLElement | null>(null)
const leftRef = ref<HTMLElement | null>(null)

const steps: TourStep[] = [
  {
    title: '首选上方',
    description: 'placement 设为 top；若上方空间不足，会自动翻转到下方。',
    target: () => topRef.value,
    placement: 'top',
  },
  {
    title: '首选右侧',
    description: '气泡出现在目标右侧，空间不足时翻转到左侧。',
    target: () => rightRef.value,
    placement: 'right',
  },
  {
    title: '首选下方',
    description: '默认位置同样是下方，这里显式声明 bottom。',
    target: () => bottomRef.value,
    placement: 'bottom',
  },
  {
    title: '首选左侧',
    description: '显式指定 left，靠近左边缘时可能翻转到右侧。',
    target: () => leftRef.value,
    placement: 'left',
  },
]
</script>

<template>
  <div class="tour-placement">
    <div class="tour-placement__options">
      <NCheckbox v-model:checked="maskClosable">点击遮罩关闭</NCheckbox>
      <NCheckbox v-model:checked="closeable">显示关闭按钮</NCheckbox>
    </div>
    <div class="tour-placement__grid">
      <span ref="topRef"><NButton size="small">上方目标</NButton></span>
      <span ref="rightRef"><NButton size="small">右侧目标</NButton></span>
      <span ref="bottomRef"><NButton size="small">下方目标</NButton></span>
      <span ref="leftRef"><NButton size="small">左侧目标</NButton></span>
    </div>
    <NButton size="small" type="primary" @click="open = true">开始引导</NButton>
    <Tour
      v-model:open="open"
      :steps="steps"
      :mask-closable="maskClosable"
      :closeable="closeable"
    />
  </div>
</template>

<style scoped>
.tour-placement {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.tour-placement__options {
  display: flex;
  gap: 18px;
}
.tour-placement__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 140px));
  gap: 12px;
}
</style>
