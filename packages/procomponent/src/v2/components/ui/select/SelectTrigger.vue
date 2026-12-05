<script setup lang="ts">
import type { SelectTriggerProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { ChevronDown } from '@lucide/vue'
import { SelectIcon, SelectTrigger } from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

const props = withDefaults(
  defineProps<SelectTriggerProps & {
    class?: HTMLAttributes['class']
    size?: 'sm' | 'default'
  }>(),
  { size: 'default' },
)

const delegatedProps = computed(() => {
  const { class: _class, size: _size, ...rest } = props
  return rest
})
</script>

<template>
  <SelectTrigger
    v-bind="delegatedProps"
    data-slot="select-trigger"
    :data-size="size"
    :class="cn(
      'bm:flex bm:h-9 bm:w-full bm:items-center bm:justify-between bm:gap-2 bm:rounded-md bm:border bm:border-input bm:bg-background bm:px-3 bm:py-2 bm:text-sm bm:whitespace-nowrap bm:text-foreground bm:outline-none bm:transition-colors bm:focus-visible:border-ring bm:focus-visible:ring-[3px] bm:focus-visible:ring-ring/30 bm:disabled:cursor-not-allowed bm:disabled:opacity-50 bm:data-[placeholder]:text-muted-foreground bm:[&_svg]:shrink-0',
      'bm:data-[size=sm]:h-8',
      props.class,
    )"
  >
    <slot />
    <SelectIcon as-child>
      <ChevronDown class="bm:size-4 bm:opacity-50" />
    </SelectIcon>
  </SelectTrigger>
</template>
