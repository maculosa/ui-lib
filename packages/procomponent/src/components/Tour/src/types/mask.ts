import type { ExtractPropTypes, PropType } from 'vue'
import type { TourRect } from './tour'

/** 遮罩层属性 */
export const tourMaskProps = {
  /** 需要镂空的高亮区域，为空时铺满全屏 */
  rect: {
    type: Object as PropType<TourRect | null>,
    default: null,
  },
  /** 镂空区域圆角（px） */
  radius: {
    type: Number,
    default: 6,
  },
  /** 遮罩颜色 */
  color: {
    type: String,
    default: 'rgba(0, 0, 0, 0.5)',
  },
} as const

export type TourMaskProps = ExtractPropTypes<typeof tourMaskProps>
