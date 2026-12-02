import { computed, defineComponent } from 'vue'
import { useWindowSize } from '@vueuse/core'
import { tourMaskProps } from './types/mask'
import { roundedRectPath } from './helpers/position'

export default defineComponent({
  name: 'TourMask',
  props: tourMaskProps,
  setup(props) {
    const { width, height } = useWindowSize()

    const path = computed(() => {
      const w = width.value
      const h = height.value
      const outer = `M0 0 H${w} V${h} H0 Z`
      const rect = props.rect
      if (!rect) return outer
      const hole = roundedRectPath(rect.left, rect.top, rect.width, rect.height, props.radius)
      return `${outer} ${hole}`
    })

    return () => (
      <div class="pro-tour__mask" aria-hidden="true">
        <svg width={width.value} height={height.value} viewBox={`0 0 ${width.value} ${height.value}`}>
          <path d={path.value} fill={props.color} fill-rule="evenodd" />
        </svg>
      </div>
    )
  },
})
