<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <tr
    data-slot="table-row"
    :class="cn(
      'bm:border-b bm:border-border bm:transition-colors bm:hover:bg-muted/50 bm:data-[state=selected]:bg-accent',
      props.class,
    )"
  >
    <slot />
  </tr>
</template>
