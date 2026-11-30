<script setup lang="ts">
import { useId } from 'vue'

withDefaults(defineProps<{ size?: number }>(), { size: 36 })

// 与 public/favicon.svg 保持同一几何，内联时用唯一 id 避免同页重复
const gradientId = `bm-brand-tile-${useId()}`
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="gradientId" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#1d1811" />
        <stop offset="1" stop-color="#0a0806" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="15" :fill="`url(#${gradientId})`" />
    <rect
      x="0.6"
      y="0.6"
      width="62.8"
      height="62.8"
      rx="14.4"
      stroke="#f4f3ef"
      stroke-opacity="0.08"
    />
    <path
      d="M20 46C20 20.67 33 20.67 33 46"
      transform="translate(32 32) scale(1.95) translate(-26.5 -36.5)"
      stroke="#f4f3ef"
      stroke-width="3.8"
      stroke-linecap="round"
    />
  </svg>
</template>
