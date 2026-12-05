<script setup lang="ts">
import type { RadioGroupItemProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { Circle } from '@lucide/vue'
import { RadioGroupItem, RadioGroupIndicator } from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<RadioGroupItemProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
</script>

<template>
  <RadioGroupItem
    data-slot="radio-group-item"
    v-bind="delegatedProps"
    :class="cn(
      'bm:aspect-square bm:size-4 bm:shrink-0 bm:rounded-full bm:border bm:border-input bm:bg-background bm:text-primary bm:shadow-xs bm:outline-none bm:focus-visible:border-ring bm:focus-visible:ring-[3px] bm:focus-visible:ring-ring/30 bm:disabled:cursor-not-allowed bm:disabled:opacity-50 bm:data-[state=checked]:border-primary',
      props.class,
    )"
  >
    <RadioGroupIndicator class="bm:flex bm:items-center bm:justify-center">
      <slot>
        <Circle class="bm:size-2 bm:fill-current" />
      </slot>
    </RadioGroupIndicator>
  </RadioGroupItem>
</template>
