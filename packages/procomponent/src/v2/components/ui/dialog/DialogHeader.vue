<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="dialog-header"
    :class="cn('bm:flex bm:flex-col bm:gap-2 bm:text-center sm:bm:text-left', props.class)"
  >
    <slot />
  </div>
</template>
