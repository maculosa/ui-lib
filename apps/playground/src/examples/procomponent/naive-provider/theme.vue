<script setup lang="ts">
import { computed, ref } from 'vue'
import { NaiveProvider } from '@banmao/procomponent'
import { darkTheme, dateEnUS, dateZhCN, enUS, zhCN } from 'naive-ui'

const dark = ref(false)
const english = ref(false)

const theme = computed(() => (dark.value ? darkTheme : null))
const themeOverrides = {
  common: {
    primaryColor: '#7c5cff',
    primaryColorHover: '#8f73ff',
    primaryColorPressed: '#6a4be0',
  },
}
const locale = computed(() => (english.value ? enUS : zhCN))
const dateLocale = computed(() => (english.value ? dateEnUS : dateZhCN))
</script>

<template>
  <NaiveProvider
    :theme="theme"
    :theme-overrides="themeOverrides"
    :locale="locale"
    :date-locale="dateLocale"
  >
    <NCard size="small">
      <div class="np-theme-controls">
        <label class="np-toggle">
          <span>暗色主题</span>
          <NSwitch v-model:value="dark" />
        </label>
        <label class="np-toggle">
          <span>English</span>
          <NSwitch v-model:value="english" />
        </label>
      </div>
      <NSpace align="center">
        <NButton type="primary">主色按钮</NButton>
        <NDatePicker type="date" :style="{ width: '200px' }" />
      </NSpace>
    </NCard>
  </NaiveProvider>
</template>

<style scoped>
.np-theme-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 16px;
}
.np-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}
</style>
