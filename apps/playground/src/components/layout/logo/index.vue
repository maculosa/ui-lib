<script setup lang="ts">
import { t } from '@/locales'

withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })
</script>

<template>
  <RouterLink to="/" class="bm-logo" :aria-label="t('common.brandHome')">
    <svg class="bm-logo-mark" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="bm-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#1d1811" />
          <stop offset="1" stop-color="#0a0806" />
        </linearGradient>
        <linearGradient
          id="bm-ink"
          gradientUnits="userSpaceOnUse"
          x1="18.45"
          y1="0"
          x2="47.55"
          y2="0"
        >
          <stop offset="0.5" stop-color="#f4f3ef" />
          <stop offset="0.5" stop-color="#f04e23" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#bm-tile)" />
      <rect
        x="0.6"
        y="0.6"
        width="62.8"
        height="62.8"
        rx="14.4"
        fill="none"
        stroke="#f4f3ef"
        stroke-opacity="0.08"
      />
      <path
        d="M20 46C20 20.67 33 20.67 33 46C33 20.67 46 20.67 46 46"
        transform="translate(-1 -4.5) translate(33 36.5) scale(1.35) translate(-33 -36.5)"
        fill="none"
        stroke="url(#bm-ink)"
        stroke-width="3.1"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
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