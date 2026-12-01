import { computed } from 'vue'
import type { WatermarkProps } from '../types'

export interface WatermarkBg {
  /** 画布平铺图的 base64 地址 */
  base64: string
  /** 单块瓦片的 CSS 宽度（px） */
  width: number
  /** 单块瓦片的 CSS 高度（px） */
  height: number
}

const EMPTY: WatermarkBg = { base64: '', width: 0, height: 0 }

const DEFAULT_COLOR = 'rgba(0, 0, 0, 0.15)'

export function useWatermarkBg(props: WatermarkProps) {
  return computed<WatermarkBg>(() => {
    const text = props.text ?? ''
    if (!text || typeof document === 'undefined')
      return EMPTY

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx)
      return EMPTY

    const dpr = window.devicePixelRatio || 1
    const fontSize = props.fontSize ?? 16
    const fontWeight = props.fontWeight ?? 'normal'
    const fontFamily = props.fontFamily ?? 'sans-serif'
    const rotate = ((props.rotate ?? -30) * Math.PI) / 180
    const [gapX, gapY] = Array.isArray(props.gap)
      ? props.gap
      : [props.gap ?? 50, props.gap ?? 50]

    // 字体尺寸按 dpr 放大，保证高分屏清晰
    const font = `${fontWeight} ${fontSize * dpr}px ${fontFamily}`
    ctx.font = font
    const metrics = ctx.measureText(text)
    const textWidth = metrics.width
    const ascent = metrics.actualBoundingBoxAscent ?? fontSize * dpr * 0.8
    const descent = metrics.actualBoundingBoxDescent ?? fontSize * dpr * 0.2
    const textHeight = ascent + descent

    // 旋转后文本的包围盒，瓦片按包围盒 + 间距扩张，避免长文本产生过大空白
    const cos = Math.abs(Math.cos(rotate))
    const sin = Math.abs(Math.sin(rotate))
    const rotatedWidth = textWidth * cos + textHeight * sin
    const rotatedHeight = textWidth * sin + textHeight * cos

    const width = Math.max(1, Math.ceil(rotatedWidth + gapX * dpr))
    const height = Math.max(1, Math.ceil(rotatedHeight + gapY * dpr))

    // 修改尺寸会重置上下文状态，需在设置尺寸后重新配置
    canvas.width = width
    canvas.height = height

    ctx.translate(width / 2, height / 2)
    ctx.rotate(rotate)
    ctx.font = font
    ctx.fillStyle = props.color ?? DEFAULT_COLOR
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 0, 0)

    return {
      base64: canvas.toDataURL(),
      width: width / dpr,
      height: height / dpr,
    }
  })
}
