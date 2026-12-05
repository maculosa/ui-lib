<script setup lang="ts">
import type { DialogContentEmits, DialogContentProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { X } from '@lucide/vue'
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  useForwardPropsEmits,
} from 'reka-ui'
import { computed } from 'vue'
import { cn } from '../../../lib/utils'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<
    DialogContentProps & {
      class?: HTMLAttributes['class']
      showCloseButton?: boolean
    }
  >(),
  { showCloseButton: true },
)
const emits = defineEmits<DialogContentEmits>()
const delegatedProps = computed(() => {
  const { class: _class, showCloseButton: _showCloseButton, ...rest } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <DialogPortal>
    <DialogOverlay
      data-slot="dialog-overlay"
      class="bm-v2-portal bm:fixed bm:inset-0 bm:z-50 bm:bg-black/50 bm:data-[state=open]:animate-in bm:data-[state=closed]:animate-out"
    />
    <DialogContent
      v-bind="{ ...$attrs, ...forwarded }"
      data-slot="dialog-content"
      :class="cn(
        'bm-v2-portal bm:fixed bm:left-1/2 bm:top-1/2 bm:z-50 bm:grid bm:w-[calc(100%-2rem)] bm:max-w-lg bm:-translate-x-1/2 bm:-translate-y-1/2 bm:gap-4 bm:rounded-lg bm:border bm:border-border bm:bg-background bm:p-6 bm:text-foreground bm:shadow-lg bm:outline-none',
        props.class,
      )"
    >
      <slot />
      <DialogClose
        v-if="showCloseButton"
        data-slot="dialog-close"
        aria-label="关闭"
        class="bm:absolute bm:right-4 bm:top-4 bm:rounded-xs bm:text-muted-foreground bm:opacity-70 bm:outline-none bm:transition-opacity bm:hover:opacity-100 bm:focus-visible:ring-[3px] bm:focus-visible:ring-ring/40 bm:disabled:pointer-events-none"
      >
        <X class="bm:size-4" />
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
