<script setup lang="ts">
import type { SelectValueProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { SelectValue } from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<SelectValueProps & { class?: HTMLAttributes['class'] }>()
const delegatedProps = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
</script>

<template>
  <SelectValue
    data-slot="select-value"
    v-bind="delegatedProps"
    :class="cn('bm:line-clamp-1 bm:flex bm:items-center bm:gap-2', props.class)"
  >
    <slot />
  </SelectValue>
</template>
