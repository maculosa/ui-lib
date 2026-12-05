<script setup lang="ts">
import type { SelectContentEmits, SelectContentProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import {
  SelectContent,
  SelectPortal,
  SelectViewport,
  useForwardPropsEmits,
} from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<SelectContentProps & { class?: HTMLAttributes['class'] }>(),
  { position: 'popper', sideOffset: 4 },
)
const emits = defineEmits<SelectContentEmits>()

const delegatedProps = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <SelectPortal>
    <SelectContent
      v-bind="{ ...$attrs, ...forwarded }"
      data-slot="select-content"
      :class="cn(
        'bm-v2-portal bm:relative bm:z-50 bm:max-h-96 bm:min-w-32 bm:overflow-hidden bm:rounded-md bm:border bm:border-border bm:bg-popover bm:text-popover-foreground bm:shadow-md bm:data-[state=open]:animate-in bm:data-[state=closed]:animate-out',
        position === 'popper' && 'bm:data-[side=bottom]:translate-y-1',
        props.class,
      )"
    >
      <SelectViewport
        :class="cn(
          'bm:p-1',
          position === 'popper' && 'bm:h-[var(--reka-select-trigger-height)] bm:w-full bm:min-w-[var(--reka-select-trigger-width)]',
        )"
      >
        <slot />
      </SelectViewport>
    </SelectContent>
  </SelectPortal>
</template>
