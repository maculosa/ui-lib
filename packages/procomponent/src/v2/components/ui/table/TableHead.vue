<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <th
    data-slot="table-head"
    :class="cn(
      'bm:h-10 bm:px-3 bm:text-left bm:align-middle bm:bg-muted/60 bm:text-xs bm:font-medium bm:text-muted-foreground bm:whitespace-nowrap',
      props.class,
    )"
  >
    <slot />
  </th>
</template>
