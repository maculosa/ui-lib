<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="dialog-footer"
    :class="cn('bm:flex bm:flex-col-reverse bm:gap-2 sm:bm:flex-row sm:bm:justify-end', props.class)"
  >
    <slot />
  </div>
</template>
