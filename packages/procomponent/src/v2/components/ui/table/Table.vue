<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <div data-slot="table-container" class="bm:relative bm:w-full bm:overflow-x-auto">
    <table
      data-slot="table"
      :class="cn('bm:w-full bm:caption-bottom bm:text-sm', props.class)"
    >
      <slot />
    </table>
  </div>
</template>
