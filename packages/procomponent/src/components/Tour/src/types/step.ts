import type { ExtractPropTypes } from 'vue'

/** 引导气泡面板属性 */
export const tourStepProps = {
  /** 步骤标题 */
  title: {
    type: String,
    default: '',
  },
  /** 步骤描述 */
  description: {
    type: String,
    default: '',
  },
  /** 当前步骤下标（从 0 开始） */
  current: {
    type: Number,
    default: 0,
  },
  /** 步骤总数 */
  total: {
    type: Number,
    default: 0,
  },
  /** 是否显示关闭按钮 */
  closeable: {
    type: Boolean,
    default: true,
  },
} as const

export type TourStepProps = ExtractPropTypes<typeof tourStepProps>
