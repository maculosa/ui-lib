<script setup lang="ts">
import type { DropdownMenuSeparatorProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { DropdownMenuSeparator } from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<
  DropdownMenuSeparatorProps & { class?: HTMLAttributes['class'] }
>()
const delegatedProps = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
</script>

<template>
  <DropdownMenuSeparator
    v-bind="delegatedProps"
    data-slot="dropdown-menu-separator"
    :class="cn('bm:-mx-1 bm:my-1 bm:h-px bm:bg-border', props.class)"
  />
</template>
