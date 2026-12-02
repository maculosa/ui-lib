<script setup lang="ts">
import { ref } from 'vue'
import { NButton, NTag } from 'naive-ui'
import { Tour } from '@banmao/procomponent'

const open = ref(false)
const current = ref(0)
const tourRef = ref<any>(null)

const searchRef = ref<HTMLElement | null>(null)
const submitRef = ref<HTMLElement | null>(null)
const resultRef = ref<HTMLElement | null>(null)

const steps = [
  { title: '搜索框', description: '输入关键词开始检索。', target: () => searchRef.value },
  { title: '执行搜索', description: '点击按钮或回车提交。', target: () => submitRef.value },
  { title: '结果区', description: '搜索结果会显示在这里。', target: () => resultRef.value },
]
</script>

<template>
  <div class="tour-imperative">
    <div class="tour-imperative__bar">
      <span ref="searchRef"><NButton size="small">搜索</NButton></span>
      <span ref="submitRef"><NButton size="small" type="primary">提交</NButton></span>
      <NTag size="small" :bordered="false">当前：{{ current + 1 }} / {{ steps.length }}</NTag>
    </div>

    <div ref="resultRef" class="tour-imperative__result">结果区</div>

    <div class="tour-imperative__actions">
      <NButton size="small" type="primary" @click="tourRef?.start()">开始</NButton>
      <NButton size="small" @click="tourRef?.prev()">上一步</NButton>
      <NButton size="small" @click="tourRef?.next()">下一步</NButton>
      <NButton size="small" quaternary @click="tourRef?.finish()">结束</NButton>
    </div>

    <Tour ref="tourRef" v-model:open="open" :steps="steps" @change="current = $event" />
  </div>
</template>

<style scoped>
.tour-imperative {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.tour-imperative__bar {
  display: flex;
  align-items: center;
  gap: 10px;
}
.tour-imperative__result {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 120px;
  border: 1px dashed var(--color-divider);
  border-radius: 10px;
  background: var(--color-fill);
  color: var(--color-foreground-secondary);
  font-size: 13px;
}
.tour-imperative__actions {
  display: flex;
  gap: 8px;
}
</style>
