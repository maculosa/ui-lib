<script setup lang="ts">
import type { SelectItemProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { Check } from '@lucide/vue'
import { SelectItem, SelectItemIndicator, SelectItemText } from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<SelectItemProps & { class?: HTMLAttributes['class'] }>()
const delegatedProps = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
</script>

<template>
  <SelectItem
    v-bind="delegatedProps"
    data-slot="select-item"
    :class="cn(
      'bm:relative bm:flex bm:w-full bm:cursor-default bm:select-none bm:items-center bm:gap-2 bm:rounded-sm bm:py-1.5 bm:pl-2 bm:pr-8 bm:text-sm bm:outline-none bm:focus:bg-accent bm:focus:text-accent-foreground bm:data-[disabled]:pointer-events-none bm:data-[disabled]:opacity-50',
      props.class,
    )"
  >
    <span class="bm:absolute bm:right-2 bm:flex bm:size-3.5 bm:items-center bm:justify-center">
      <SelectItemIndicator>
        <slot name="indicator-icon">
          <Check class="bm:size-4" />
        </slot>
      </SelectItemIndicator>
    </span>
    <SelectItemText>
      <slot />
    </SelectItemText>
  </SelectItem>
</template>
