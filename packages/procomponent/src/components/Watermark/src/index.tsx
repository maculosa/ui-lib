import { defineComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useWatermarkBg } from './hooks/useWatermarkBg'
import { watermarkProps } from './types'
import './index.scss'

export default defineComponent({
  name: 'Watermark',
  props: watermarkProps,
  setup(props, { slots }) {
    const containerRef = ref<HTMLDivElement | null>(null)
    const bg = useWatermarkBg(props)

    let overlay: HTMLDivElement | null = null
    let observer: MutationObserver | null = null

    function observe() {
      if (!observer)
        return
      observer.disconnect()
      if (containerRef.value)
        observer.observe(containerRef.value, { childList: true })
      if (overlay)
        observer.observe(overlay, { attributes: true })
    }

    function createOverlay() {
      const host = containerRef.value
      if (!host)
        return
      const div = document.createElement('div')
      div.className = 'watermark-overlay'
      div.setAttribute('aria-hidden', 'true')
      host.appendChild(div)
      overlay = div
    }

    function applyOverlay() {
      const host = containerRef.value
      if (!host)
        return

      const { base64, width, height } = bg.value
      if (!base64) {
        overlay?.remove()
        overlay = null
        observe()
        return
      }

      if (!overlay)
        createOverlay()
      if (!overlay)
        return

      // 断开监听后再写入样式，避免自身修改触发防篡改重建
      observer?.disconnect()
      overlay.style.position = props.fullscreen ? 'fixed' : 'absolute'
      overlay.style.top = '0'
      overlay.style.left = '0'
      overlay.style.right = '0'
      overlay.style.bottom = '0'
      overlay.style.zIndex = String(props.zIndex)
      overlay.style.pointerEvents = 'none'
      overlay.style.backgroundRepeat = 'repeat'
      overlay.style.backgroundImage = `url(${base64})`
      overlay.style.backgroundSize = `${width}px ${height}px`
      observe()
    }

    function handleMutations(mutations: MutationRecord[]) {
      for (const mutation of mutations) {
        // 覆盖层被外部移除：重建
        if (mutation.type === 'childList') {
          if (!overlay || !containerRef.value?.contains(overlay)) {
            overlay = null
            applyOverlay()
            return
          }
        }
        // 覆盖层样式被外部篡改：重写
        if (mutation.type === 'attributes' && mutation.target === overlay) {
          applyOverlay()
          return
        }
      }
    }

    watch(
      () => [
        props.text,
        props.color,
        props.fontSize,
        props.fontWeight,
        props.fontFamily,
        props.rotate,
        props.gap,
        props.fullscreen,
        props.zIndex,
      ],
      () => applyOverlay(),
      { deep: true },
    )

    onMounted(() => {
      observer = new MutationObserver(handleMutations)
      applyOverlay()
      observe()
    })

    onBeforeUnmount(() => {
      observer?.disconnect()
      observer = null
      overlay?.remove()
      overlay = null
    })

    return () => (
      <div ref={containerRef} class="watermark-container">
        { slots.default?.() }
      </div>
    )
  },
})
