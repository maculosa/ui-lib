<script setup lang="ts">
import type { DialogTitleProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { DialogTitle } from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

const props = defineProps<DialogTitleProps & { class?: HTMLAttributes['class'] }>()
const delegatedProps = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
</script>

<template>
  <DialogTitle
    v-bind="delegatedProps"
    data-slot="dialog-title"
    :class="cn('bm:text-lg bm:font-semibold bm:leading-none', props.class)"
  >
    <slot />
  </DialogTitle>
</template>
