import type { ExtractPropTypes, PropType } from 'vue'

/** 目标元素相对视口的矩形区域 */
export interface TourRect {
  left: number
  top: number
  width: number
  height: number
}

/** 引导气泡相对目标元素的位置 */
export type TourPlacement = 'top' | 'bottom' | 'left' | 'right'

/** 单步引导配置 */
export interface TourStep {
  /** 步骤标题 */
  title?: string
  /** 步骤描述，支持换行 */
  description?: string
  /** 返回高亮目标元素；返回 null 时气泡居中显示 */
  target: () => HTMLElement | null | undefined
  /** 气泡相对目标的首选位置，空间不足会自动翻转，默认 bottom */
  placement?: TourPlacement
}

export const tourProps = {
  /** 是否显示引导 */
  open: {
    type: Boolean,
    default: false,
  },
  /** 步骤列表 */
  steps: {
    type: Array as PropType<TourStep[]>,
    default: () => [],
  },
  /** 初始步骤下标 */
  defaultActive: {
    type: Number,
    default: 0,
  },
  /** 点击遮罩是否关闭引导 */
  maskClosable: {
    type: Boolean,
    default: false,
  },
  /** 是否显示右上角关闭按钮（同时控制 Esc 关闭） */
  closeable: {
    type: Boolean,
    default: true,
  },
  /** 是否显示遮罩 */
  showMask: {
    type: Boolean,
    default: true,
  },
  /** 遮罩颜色 */
  maskColor: {
    type: String,
    default: 'rgba(0, 0, 0, 0.5)',
  },
  /** 气泡与目标元素的间距（px） */
  gap: {
    type: Number,
    default: 12,
  },
  /** 层级，遮罩使用该值，气泡在其上方 */
  zIndex: {
    type: Number,
    default: 2002,
  },
  /** 切换步骤时是否将目标滚动到可视区域 */
  scrollIntoView: {
    type: Boolean,
    default: true,
  },
} as const

export type TourProps = ExtractPropTypes<typeof tourProps>

export const tourEmits = {
  'update:open': (open: boolean) => typeof open === 'boolean',
  change: (current: number) => Number.isInteger(current),
  close: (current: number) => Number.isInteger(current),
  finish: () => true,
}

export interface TourInstance {
  /** 从 defaultActive 开始（并打开引导） */
  start: () => void
  next: () => void
  prev: () => void
  goTo: (index: number) => void
  finish: () => void
  close: () => void
}
