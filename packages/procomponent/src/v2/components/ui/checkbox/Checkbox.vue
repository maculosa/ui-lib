<script setup lang="ts">
import type { CheckboxRootProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { Check } from '@lucide/vue'
import { CheckboxIndicator, CheckboxRoot } from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

type CheckboxChecked = boolean | 'indeterminate'

interface Props extends Omit<CheckboxRootProps, 'modelValue' | 'defaultValue'> {
  checked?: CheckboxChecked | null
  modelValue?: CheckboxChecked | null
  defaultChecked?: CheckboxChecked
  class?: HTMLAttributes['class']
}

const props = defineProps<Props>()
const emits = defineEmits<{
  'update:checked': [value: CheckboxChecked]
  'update:modelValue': [value: CheckboxChecked]
}>()

const checked = computed(() =>
  props.checked !== undefined ? props.checked : props.modelValue,
)

const delegatedProps = computed(() => {
  const {
    class: _class,
    checked: _checked,
    modelValue: _modelValue,
    defaultChecked: _defaultChecked,
    ...rest
  } = props
  return rest
})

function handleUpdate(value: CheckboxChecked) {
  emits('update:checked', value)
  emits('update:modelValue', value)
}
</script>

<template>
  <CheckboxRoot
    v-slot="slotProps"
    v-bind="delegatedProps"
    :model-value="checked"
    :default-value="defaultChecked"
    data-slot="checkbox"
    :class="cn(
      'bm:peer bm:size-4 bm:shrink-0 bm:rounded-[4px] bm:border bm:border-input bm:bg-background bm:shadow-xs bm:outline-none bm:transition-colors bm:focus-visible:border-ring bm:focus-visible:ring-[3px] bm:focus-visible:ring-ring/30 bm:disabled:cursor-not-allowed bm:disabled:opacity-50 bm:data-[state=checked]:border-primary bm:data-[state=checked]:bg-primary bm:data-[state=checked]:text-primary-foreground bm:data-[state=indeterminate]:border-primary bm:data-[state=indeterminate]:bg-primary bm:data-[state=indeterminate]:text-primary-foreground',
      props.class,
    )"
    @update:model-value="handleUpdate"
  >
    <CheckboxIndicator
      data-slot="checkbox-indicator"
      class="bm:grid bm:place-content-center bm:text-current"
    >
      <slot v-bind="slotProps">
        <Check class="bm:size-3.5" />
      </slot>
    </CheckboxIndicator>
  </CheckboxRoot>
</template>
