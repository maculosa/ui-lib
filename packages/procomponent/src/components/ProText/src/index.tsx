import { useClipboard } from '@vueuse/core'
import { NText, NTooltip } from 'naive-ui'
import { computed, defineComponent, onBeforeUnmount, ref, toRef } from 'vue'
import TextClamp from 'vue3-text-clamp'
import BmIconCheck from '~icons/bm-icon/check'
import BmIconCopy from '~icons/bm-icon/copy'

import { textProps } from './types'

import './styles/css'

const COPY_RESET_DELAY = 2500

const ProTextCopyIcon = defineComponent({
  name: 'ProTextCopyIcon',
  props: {
    copied: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    return () => (props.copied ? <BmIconCheck /> : <BmIconCopy />)
  },
})

export default defineComponent({
  name: 'ProText',
  props: textProps,
  emits: ['copy', 'copy-error'],
  setup(props, { attrs, emit }) {
    const text = toRef(props, 'text')
    const content = computed(() => String(text.value ?? ''))
    const lineClamp = computed(() => {
      const lines = Number(props.lineClamp)
      return Number.isFinite(lines) && lines > 0 ? Math.floor(lines) : 1
    })

    const isCopied = ref(false)
    const isClamped = ref(false)
    let resetTimer: ReturnType<typeof setTimeout> | undefined

    const { copy } = useClipboard({ legacy: true })

    function scheduleReset() {
      if (resetTimer) clearTimeout(resetTimer)
      resetTimer = setTimeout(() => {
        isCopied.value = false
        resetTimer = undefined
      }, COPY_RESET_DELAY)
    }

    async function handleCopy(event?: Event) {
      event?.stopPropagation()
      if (!content.value) {
        return
      }

      try {
        await copy(content.value)
        isCopied.value = true
        scheduleReset()
        emit('copy', content.value)
      } catch (error) {
        emit('copy-error', error)
      }
    }

    function handleCopyKeydown(event: KeyboardEvent) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        handleCopy(event)
      }
    }

    function handleClampChange(clamped: boolean) {
      isClamped.value = clamped
    }

    onBeforeUnmount(() => {
      if (resetTimer) clearTimeout(resetTimer)
    })

    function renderCopy() {
      if (!props.copyable || !content.value) {
        return null
      }

      return (
        <span
          class={['pro-text__copy', { 'pro-text__copy--copied': isCopied.value }]}
          role="button"
          tabindex={0}
          aria-label={isCopied.value ? props.copiedTooltip : props.copyTooltip}
          title={isCopied.value ? props.copiedTooltip : props.copyTooltip}
          onClick={handleCopy}
          onKeydown={handleCopyKeydown}
        >
          <ProTextCopyIcon copied={isCopied.value} />
        </span>
      )
    }

    function renderClamp() {
      return (
        <TextClamp
          text={content.value}
          maxLines={lineClamp.value}
          autoResize
          {...{ 'onClamp-change': handleClampChange }}
        >
          {{
            after: () => renderCopy(),
          }}
        </TextClamp>
      )
    }

    return () => {
      if (props.ellipsis) {
        return (
          <NText {...attrs} tag="div" type={props.type}>
            <NTooltip disabled={!isClamped.value}>
              {{
                trigger: renderClamp,
                default: () => <div class="pro-text__tooltip">{content.value}</div>,
              }}
            </NTooltip>
          </NText>
        )
      }

      return (
        <NText {...attrs} type={props.type}>
          {content.value}
          {renderCopy()}
        </NText>
      )
    }
  },
})
