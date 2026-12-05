<script setup lang="ts">
import type { DropdownMenuLabelProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { DropdownMenuLabel } from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<
  DropdownMenuLabelProps & { class?: HTMLAttributes['class']; inset?: boolean }
>()
const delegatedProps = computed(() => {
  const { class: _class, inset: _inset, ...rest } = props
  return rest
})
</script>

<template>
  <DropdownMenuLabel
    v-bind="delegatedProps"
    data-slot="dropdown-menu-label"
    :data-inset="inset ? '' : undefined"
    :class="cn('bm:px-2 bm:py-1.5 bm:text-xs bm:font-medium bm:text-muted-foreground bm:data-[inset]:pl-8', props.class)"
  >
    <slot />
  </DropdownMenuLabel>
</template>
