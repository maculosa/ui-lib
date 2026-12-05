<script setup lang="ts">
import type { DropdownMenuCheckboxItemEmits, DropdownMenuCheckboxItemProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { Check } from '@lucide/vue'
import {
  DropdownMenuCheckboxItem,
  DropdownMenuItemIndicator,
  useForwardPropsEmits,
} from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<
  DropdownMenuCheckboxItemProps & { class?: HTMLAttributes['class'] }
>()
const emits = defineEmits<DropdownMenuCheckboxItemEmits>()
const delegatedProps = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <DropdownMenuCheckboxItem
    v-bind="forwarded"
    data-slot="dropdown-menu-checkbox-item"
    :class="cn(
      'bm:relative bm:flex bm:cursor-pointer bm:select-none bm:items-center bm:gap-2 bm:rounded-sm bm:py-1.5 bm:pl-8 bm:pr-2 bm:text-sm bm:outline-none bm:focus:bg-accent bm:focus:text-accent-foreground bm:data-[disabled]:pointer-events-none bm:data-[disabled]:opacity-50',
      props.class,
    )"
  >
    <span class="bm:absolute bm:left-2 bm:flex bm:size-4 bm:items-center bm:justify-center">
      <DropdownMenuItemIndicator>
        <Check class="bm:size-4" />
      </DropdownMenuItemIndicator>
    </span>
    <slot />
  </DropdownMenuCheckboxItem>
</template>
