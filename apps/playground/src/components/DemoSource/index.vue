<script setup lang="ts">
import { ref } from 'vue'
import { NCollapseTransition } from 'naive-ui'
import CodePreview from '@/components/CodePreview/index.vue'
import { t } from '@/locales'

withDefaults(
  defineProps<{
    code: string
    language?: string
  }>(),
  { language: 'xml' },
)

const open = ref(false)
</script>

<template>
  <div class="demo-source" :class="{ 'is-open': open }">
    <button
      type="button"
      class="demo-source-toggle"
      :aria-expanded="open"
      @click="open = !open"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M8 6l-6 6 6 6M16 6l6 6-6 6" />
      </svg>
      <span>{{ open ? t('common.hideSource') : t('common.viewSource') }}</span>
      <svg class="demo-source-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>

    <NCollapseTransition :show="open">
      <div v-if="open" class="demo-source-code">
        <CodePreview :code="code" :language="language" />
      </div>
    </NCollapseTransition>
  </div>
</template>

<style scoped>
.demo-source {
  margin-top: 12px;
}

.demo-source-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 11px;
  border: 1px solid var(--color-divider);
  border-radius: 8px;
  background: transparent;
  color: var(--color-foreground-secondary);
  font-family: var(--font-sans);
  font-size: 12.5px;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
}

.demo-source-toggle:hover,
.demo-source.is-open .demo-source-toggle {
  color: var(--color-primary);
  border-color: var(--color-primary);
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
}

.demo-source-toggle svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.demo-source-chevron {
  transition: transform 0.2s ease;
}

.demo-source.is-open .demo-source-chevron {
  transform: rotate(180deg);
}

.demo-source-code {
  margin-top: 10px;
  border: 1px solid var(--bm-code-divider);
  border-radius: 10px;
  overflow: hidden;
}

.demo-source-code :deep(.code-preview) {
  border-top: none;
}
</style>
