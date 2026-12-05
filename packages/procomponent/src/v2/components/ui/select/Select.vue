<script setup lang="ts">
import type { AcceptableValue, SelectRootProps } from 'reka-ui'
import { SelectRoot } from 'reka-ui'
import { computed } from 'vue'

type SelectValue = AcceptableValue

interface Props extends Omit<SelectRootProps, 'modelValue' | 'defaultValue'> {
  modelValue?: SelectRootProps['modelValue']
  value?: SelectRootProps['modelValue']
  defaultValue?: SelectRootProps['defaultValue']
}

const props = defineProps<Props>()
const emits = defineEmits<{
  (event: 'update:modelValue', value: SelectValue): void
  (event: 'update:value', value: SelectValue): void
  (event: 'update:open', value: boolean): void
}>()

const currentValue = computed(() =>
  props.value !== undefined ? props.value : props.modelValue,
)
const delegatedProps = computed(() => {
  const { value: _value, modelValue: _modelValue, ...rest } = props
  return rest
})

function handleUpdateValue(value: SelectValue) {
  emits('update:modelValue', value)
  emits('update:value', value)
}
</script>

<template>
  <SelectRoot
    v-slot="slotProps"
    v-bind="delegatedProps"
    :model-value="currentValue"
    data-slot="select"
    @update:model-value="handleUpdateValue"
    @update:open="emits('update:open', $event)"
  >
    <slot v-bind="slotProps" />
  </SelectRoot>
</template>
