import type { PropType } from 'vue'

export type ProTextType = 'default' | 'success' | 'info' | 'warning' | 'error'

export interface ProTextProps {
  /**
   * 文本内容
   */
  text: string

  /**
   * 是否展示复制按钮
   * @default false
   */
  copyable?: boolean

  /**
   * 是否省略溢出文本，悬停可查看完整内容
   * @default false
   */
  ellipsis?: boolean

  /**
   * 最大行数，超出后省略；数字字符串会被转换为数字
   * @default 1
   */
  lineClamp?: number | string

  /**
   * 文本类型，透传给 NText
   * @default 'default'
   */
  type?: ProTextType

  /**
   * 复制按钮的 title 与 aria-label
   * @default '复制'
   */
  copyTooltip?: string

  /**
   * 复制成功后的 title 与 aria-label
   * @default '已复制'
   */
  copiedTooltip?: string
}

export interface ProTextEmits {
  /**
   * 复制成功后触发，参数为复制的内容
   */
  (e: 'copy', text: string): void

  /**
   * 复制失败时触发
   */
  (e: 'copy-error', error: unknown): void
}

/**
 * ProText 组件 Props 定义
 * @const textProps
 */
export const textProps = {
  /**
   * 文本内容
   */
  text: {
    type: String as PropType<ProTextProps['text']>,
    default: '',
  },
  /**
   * 是否展示复制按钮
   * @default false
   */
  copyable: {
    type: Boolean as PropType<ProTextProps['copyable']>,
    default: false,
  },
  /**
   * 是否省略溢出文本
   * @default false
   */
  ellipsis: {
    type: Boolean as PropType<ProTextProps['ellipsis']>,
    default: false,
  },
  /**
   * 最大行数
   * @default 1
   */
  lineClamp: {
    type: [Number, String] as PropType<ProTextProps['lineClamp']>,
    default: 1,
  },
  /**
   * 文本类型
   * @default 'default'
   */
  type: {
    type: String as PropType<ProTextProps['type']>,
    default: 'default',
  },
  /**
   * 复制按钮的 title 与 aria-label
   * @default '复制'
   */
  copyTooltip: {
    type: String as PropType<ProTextProps['copyTooltip']>,
    default: '复制',
  },
  /**
   * 复制成功后的 title 与 aria-label
   * @default '已复制'
   */
  copiedTooltip: {
    type: String as PropType<ProTextProps['copiedTooltip']>,
    default: '已复制',
  },
}
