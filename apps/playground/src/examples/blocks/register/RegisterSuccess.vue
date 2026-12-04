<script setup lang="ts">
import { NButton, NResult } from 'naive-ui'
import { t } from '@/locales'

defineProps<{
  name: string
}>()

const emit = defineEmits<{
  reset: []
}>()
</script>

<template>
  <NResult
    status="success"
    size="small"
    :title="t('blocks.register.successTitle')"
    :description="t('blocks.register.successDesc', { name })"
  >
    <template #footer>
      <div class="reg-success-actions">
        <NButton type="primary" size="small" @click="emit('reset')">
          {{ t('blocks.register.registerAgain') }}
        </NButton>
        <a class="reg-success-link" href="/signin">
          {{ t('blocks.register.goLogin') }}
        </a>
      </div>
    </template>
  </NResult>
</template>

<style scoped>
.reg-success-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
}

.reg-success-link {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-primary);
  text-decoration: none;
}

.reg-success-link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
