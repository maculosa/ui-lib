<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { Inbox } from '@lucide/vue'
import { cn } from '../../../lib/utils'

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    class?: HTMLAttributes['class']
  }>(),
  {
    title: '暂无数据',
    description: '',
  },
)
</script>

<template>
  <div
    data-slot="empty"
    :class="cn(
      'bm:flex bm:min-h-48 bm:flex-col bm:items-center bm:justify-center bm:gap-2 bm:px-6 bm:py-10 bm:text-center',
      props.class,
    )"
  >
    <slot name="icon">
      <Inbox class="bm:size-8 bm:text-muted-foreground/60" />
    </slot>
    <div class="bm:text-sm bm:font-medium bm:text-foreground">
      <slot name="title">{{ title }}</slot>
    </div>
    <div v-if="description || $slots.description" class="bm:text-xs bm:text-muted-foreground">
      <slot name="description">{{ description }}</slot>
    </div>
    <div v-if="$slots.default" class="bm:mt-2">
      <slot />
    </div>
  </div>
</template>
