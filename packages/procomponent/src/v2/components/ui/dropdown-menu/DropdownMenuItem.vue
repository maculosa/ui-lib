<script setup lang="ts">
import type { DropdownMenuItemProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { DropdownMenuItem } from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

const props = withDefaults(
  defineProps<DropdownMenuItemProps & {
    class?: HTMLAttributes['class']
    inset?: boolean
    variant?: 'default' | 'destructive'
  }>(),
  { variant: 'default' },
)
const delegatedProps = computed(() => {
  const { class: _class, inset: _inset, variant: _variant, ...rest } = props
  return rest
})
</script>

<template>
  <DropdownMenuItem
    v-bind="delegatedProps"
    data-slot="dropdown-menu-item"
    :data-inset="inset ? '' : undefined"
    :data-variant="variant"
    :class="cn(
      'bm:relative bm:flex bm:cursor-pointer bm:select-none bm:items-center bm:gap-2 bm:rounded-sm bm:px-2 bm:py-1.5 bm:text-sm bm:outline-none bm:focus:bg-accent bm:focus:text-accent-foreground bm:data-[disabled]:pointer-events-none bm:data-[disabled]:cursor-not-allowed bm:data-[disabled]:opacity-50 bm:data-[inset]:pl-8 bm:data-[variant=destructive]:text-destructive bm:data-[variant=destructive]:focus:bg-destructive/10 bm:[&_svg]:size-4 bm:[&_svg]:shrink-0',
      props.class,
    )"
  >
    <slot />
  </DropdownMenuItem>
</template>
