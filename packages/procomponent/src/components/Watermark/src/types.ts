import type { PropType } from 'vue'

/** 水印间距：单值为水平与垂直同间距，数组为 [水平, 垂直] */
export type WatermarkGap = number | [number, number]

export interface WatermarkProps {
  /**
   * 水印文本内容
   * @default 'watermark'
   */
  text?: string

  /**
   * 水印文本颜色，可用 rgba 控制透明度
   * @default 'rgba(0, 0, 0, 0.15)'
   */
  color?: string

  /**
   * 水印文本字号（px）
   * @default 16
   */
  fontSize?: number

  /**
   * 水印文本字重
   * @default 'normal'
   */
  fontWeight?: number | string

  /**
   * 水印文本字体
   * @default 'sans-serif'
   */
  fontFamily?: string

  /**
   * 水印之间的间距（px），数组形式为 [水平, 垂直]
   * @default 50
   */
  gap?: WatermarkGap

  /**
   * 水印旋转角度（deg）
   * @default -30
   */
  rotate?: number

  /**
   * 是否全屏固定覆盖
   * @default false
   */
  fullscreen?: boolean

  /**
   * 覆盖层层级
   * @default 9999
   */
  zIndex?: number
}

/**
 * Watermark 组件 Props 定义
 * @const watermarkProps
 */
export const watermarkProps = {
  /**
   * 水印文本内容
   * @default 'watermark'
   */
  text: {
    type: String as PropType<WatermarkProps['text']>,
    default: 'watermark',
  },
  /**
   * 水印文本颜色
   * @default 'rgba(0, 0, 0, 0.15)'
   */
  color: {
    type: String as PropType<WatermarkProps['color']>,
    default: 'rgba(0, 0, 0, 0.15)',
  },
  /**
   * 水印文本字号
   * @default 16
   */
  fontSize: {
    type: Number as PropType<WatermarkProps['fontSize']>,
    default: 16,
  },
  /**
   * 水印文本字重
   * @default 'normal'
   */
  fontWeight: {
    type: [Number, String] as PropType<WatermarkProps['fontWeight']>,
    default: 'normal',
  },
  /**
   * 水印文本字体
   * @default 'sans-serif'
   */
  fontFamily: {
    type: String as PropType<WatermarkProps['fontFamily']>,
    default: 'sans-serif',
  },
  /**
   * 水印之间的间距
   * @default 50
   */
  gap: {
    type: [Number, Array] as PropType<WatermarkProps['gap']>,
    default: 50,
  },
  /**
   * 水印旋转角度
   * @default -30
   */
  rotate: {
    type: Number as PropType<WatermarkProps['rotate']>,
    default: -30,
  },
  /**
   * 是否全屏固定覆盖
   * @default false
   */
  fullscreen: {
    type: Boolean as PropType<WatermarkProps['fullscreen']>,
    default: false,
  },
  /**
   * 覆盖层层级
   * @default 9999
   */
  zIndex: {
    type: Number as PropType<WatermarkProps['zIndex']>,
    default: 9999,
  },
}
