<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <td
    data-slot="table-cell"
    :class="cn('bm:p-3 bm:align-middle bm:text-foreground', props.class)"
  >
    <slot />
  </td>
</template>
