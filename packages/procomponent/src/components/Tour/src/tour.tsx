import { computed, defineComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useElementBounding, useElementSize, useWindowSize } from '@vueuse/core'
import TourMask from './mask'
import TourStep from './step'
import { computeTourPosition } from './helpers/position'
import { tourEmits, tourProps } from './types/tour'
import type { TourInstance, TourPlacement, TourStep as TourStepConfig } from './types/tour'

import './styles/tour.scss'

const HOLE_PADDING = 4
const HOLE_RADIUS = 6
const EDGE_MARGIN = 8

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

export default defineComponent({
  name: 'Tour',
  props: tourProps,
  emits: tourEmits,
  setup(props, { emit, expose }) {
    const visible = ref(props.open)
    const active = ref(clamp(props.defaultActive, 0, props.steps.length - 1))
    const targetEl = ref<HTMLElement | null>(null)
    const panelRef = ref<HTMLElement | null>(null)

    const bounds = useElementBounding(targetEl)
    const { width: panelWidth, height: panelHeight } = useElementSize(panelRef)
    const { width: viewportWidth, height: viewportHeight } = useWindowSize()

    const total = computed(() => props.steps.length)
    const currentStep = computed<TourStepConfig | null>(() => props.steps[active.value] ?? null)

    const targetRect = computed(() => {
      if (!targetEl.value) return null
      return {
        left: bounds.left.value,
        top: bounds.top.value,
        width: bounds.width.value,
        height: bounds.height.value,
      }
    })

    const holeRect = computed(() => {
      const rect = targetRect.value
      if (!rect) return null
      return {
        left: rect.left - HOLE_PADDING,
        top: rect.top - HOLE_PADDING,
        width: rect.width + HOLE_PADDING * 2,
        height: rect.height + HOLE_PADDING * 2,
      }
    })

    const panelPosition = computed(() => {
      const size = { width: panelWidth.value, height: panelHeight.value }
      const viewport = { width: viewportWidth.value, height: viewportHeight.value }

      if (!targetRect.value) {
        return {
          placement: 'bottom' as TourPlacement,
          left: Math.max(EDGE_MARGIN, (viewport.width - size.width) / 2),
          top: Math.max(EDGE_MARGIN, (viewport.height - size.height) / 2),
        }
      }

      return computeTourPosition(
        targetRect.value,
        size,
        currentStep.value?.placement ?? 'auto',
        props.gap,
        viewport,
        EDGE_MARGIN,
      )
    })

    const panelStyle = computed(() => ({
      left: `${panelPosition.value.left}px`,
      top: `${panelPosition.value.top}px`,
    }))

    function resolveTarget() {
      const step = currentStep.value
      let el: HTMLElement | null = null
      if (step && typeof step.target === 'function') {
        try {
          el = step.target() ?? null
        }
        catch {
          el = null
        }
      }
      targetEl.value = el
      nextTick(() => bounds.update())
    }

    function scrollTargetIntoView() {
      const el = targetEl.value
      if (!props.scrollIntoView || !el || typeof el.scrollIntoView !== 'function') return
      try {
        el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
      }
      catch {
        // 部分环境（如测试用的 happy-dom）未完整实现 scrollIntoView
      }
    }

    function notifyStepChange() {
      resolveTarget()
      emit('change', active.value)
      nextTick(scrollTargetIntoView)
    }

    function setActive(next: number) {
      const value = clamp(next, 0, total.value - 1)
      if (value === active.value) return
      active.value = value
      notifyStepChange()
    }

    function start() {
      active.value = clamp(props.defaultActive, 0, total.value - 1)
      visible.value = true
      emit('update:open', true)
      notifyStepChange()
    }

    function next() {
      if (active.value >= total.value - 1) finish()
      else setActive(active.value + 1)
    }

    function prev() {
      setActive(active.value - 1)
    }

    function goTo(index: number) {
      setActive(index)
    }

    function close() {
      if (!visible.value) return
      visible.value = false
      emit('close', active.value)
      emit('update:open', false)
    }

    function finish() {
      visible.value = false
      emit('finish')
      emit('update:open', false)
    }

    watch(() => props.open, (open) => {
      visible.value = open
    })

    watch(visible, (isVisible) => {
      if (!isVisible) return
      active.value = clamp(props.defaultActive, 0, total.value - 1)
      resolveTarget()
      nextTick(scrollTargetIntoView)
    })

    watch(currentStep, () => resolveTarget())

    watch(() => props.steps, () => {
      active.value = clamp(active.value, 0, total.value - 1)
      resolveTarget()
    })

    function onKeydown(event: KeyboardEvent) {
      if (visible.value && event.key === 'Escape' && props.closeable) {
        event.stopPropagation()
        close()
      }
    }

    if (typeof window !== 'undefined') window.addEventListener('keydown', onKeydown)

    onMounted(() => {
      if (visible.value) {
        resolveTarget()
        nextTick(scrollTargetIntoView)
      }
    })

    onBeforeUnmount(() => {
      if (typeof window !== 'undefined') window.removeEventListener('keydown', onKeydown)
    })

    expose<TourInstance>({ start, next, prev, goTo, finish, close })

    return () => {
      if (!visible.value || !currentStep.value) return null

      return (
        <div class="pro-tour" style={{ zIndex: props.zIndex }}>
          {props.showMask && (
            <TourMask rect={holeRect.value} radius={HOLE_RADIUS} color={props.maskColor} />
          )}
          {props.maskClosable && <div class="pro-tour__mask-catcher" onClick={close} />}
          <div ref={panelRef} class="pro-tour__panel" style={panelStyle.value}>
            <TourStep
              title={currentStep.value.title}
              description={currentStep.value.description}
              current={active.value}
              total={total.value}
              closeable={props.closeable}
              onPrev={prev}
              onNext={next}
              onClose={close}
              onFinish={finish}
            />
          </div>
        </div>
      )
    }
  },
})
