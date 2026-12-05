<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { useVModel } from '@vueuse/core'
import { cn } from '../../../lib/utils'

const props = defineProps<{
  modelValue?: string | number
  defaultValue?: string | number
  class?: HTMLAttributes['class']
}>()

const emits = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const modelValue = useVModel(props, 'modelValue', emits, {
  passive: true,
  defaultValue: props.defaultValue,
})
</script>

<template>
  <input
    v-model="modelValue"
    data-slot="input"
    :class="cn(
      'bm:flex bm:h-9 bm:w-full bm:min-w-0 bm:rounded-md bm:border bm:border-input bm:bg-background bm:px-3 bm:py-1 bm:text-sm bm:text-foreground bm:outline-none bm:transition-colors bm:placeholder:text-muted-foreground bm:focus-visible:border-ring bm:focus-visible:ring-[3px] bm:focus-visible:ring-ring/30 bm:disabled:cursor-not-allowed bm:disabled:opacity-50 bm:aria-invalid:border-destructive',
      props.class,
    )"
  >
</template>
