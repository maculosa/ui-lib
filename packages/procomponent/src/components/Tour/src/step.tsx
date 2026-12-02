import { computed, defineComponent } from 'vue'
import { NButton, NSpace } from 'naive-ui'
import { tourStepProps } from './types/step'

import './styles/step.scss'

export default defineComponent({
  name: 'TourStep',
  props: tourStepProps,
  emits: ['prev', 'next', 'close', 'finish'],
  setup(props, { emit }) {
    const isFirst = computed(() => props.current <= 0)
    const isLast = computed(() => props.current >= props.total - 1)

    return () => (
      <div class="pro-tour__card" role="dialog" aria-label={props.title || 'Tour'}>
        <div class="pro-tour__header">
          <div class="pro-tour__title">{props.title}</div>
          {props.closeable && (
            <button
              type="button"
              class="pro-tour__close"
              aria-label="关闭"
              onClick={() => emit('close')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          )}
        </div>
        <div class="pro-tour__body">{props.description}</div>
        <div class="pro-tour__footer">
          <span class="pro-tour__counter">
            {props.current + 1} / {props.total}
          </span>
          <NSpace justify="end" size={8}>
            {!isFirst.value && (
              <NButton size="small" onClick={() => emit('prev')}>
                上一步
              </NButton>
            )}
            <NButton
              size="small"
              type="primary"
              onClick={() => (isLast.value ? emit('finish') : emit('next'))}
            >
              {isLast.value ? '完成' : '下一步'}
            </NButton>
          </NSpace>
        </div>
      </div>
    )
  },
})
