<script setup lang="ts">
import { t } from '@/locales'
import BrandMark from '@/components/BrandMark/index.vue'

withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })
</script>

<template>
  <RouterLink to="/" class="bm-logo" :aria-label="t('common.brandHome')">
    <BrandMark class="bm-logo-mark" />
    <span class="bm-logo-word">
      <span class="bm-logo-name">Banmao<em>UI</em></span>
      <span v-if="!compact" class="bm-logo-sub">{{ t('common.brandSub') }}</span>
    </span>
  </RouterLink>
</template>

<style scoped>
.bm-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  flex-shrink: 0;
}
.bm-logo-mark {
  width: 36px;
  height: 36px;
  transition: transform 0.35s cubic-bezier(0.19, 1, 0.22, 1);
}
.bm-logo:hover .bm-logo-mark {
  transform: rotate(-6deg) scale(1.05);
}
.bm-logo-word {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}
.bm-logo-name {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--color-foreground);
}
.bm-logo-name em {
  font-style: normal;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  vertical-align: 0.46em;
  margin-left: 2px;
  color: var(--color-primary);
}
.bm-logo-sub {
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.12em;
  color: var(--color-foreground-tertiary);
  text-transform: uppercase;
}
</style>