import type { TourPlacement, TourRect } from '../types/tour'

export interface TourSize {
  width: number
  height: number
}

export interface TourViewport {
  width: number
  height: number
}

export interface TourPosition {
  placement: TourPlacement
  left: number
  top: number
}

const OPPOSITE: Record<TourPlacement, TourPlacement> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
}

const FALLBACK_ORDER: TourPlacement[] = ['bottom', 'top', 'right', 'left']

/**
 * 计算气泡相对目标元素的位置。
 * preferred 为 auto 或首选方向空间不足时，会优先翻转到对侧，再退化为空间最大的一侧；
 * 最终结果会夹取在视口内，避免气泡溢出屏幕。
 */
export function computeTourPosition(
  rect: TourRect,
  tooltip: TourSize,
  preferred: TourPlacement | 'auto',
  gap: number,
  viewport: TourViewport,
  margin = 8,
): TourPosition {
  const space: Record<TourPlacement, number> = {
    top: rect.top,
    bottom: viewport.height - (rect.top + rect.height),
    left: rect.left,
    right: viewport.width - (rect.left + rect.width),
  }
  const fits: Record<TourPlacement, boolean> = {
    top: space.top >= tooltip.height + gap,
    bottom: space.bottom >= tooltip.height + gap,
    left: space.left >= tooltip.width + gap,
    right: space.right >= tooltip.width + gap,
  }

  let placement: TourPlacement
  if (preferred === 'auto') {
    placement =
      FALLBACK_ORDER.find(side => fits[side]) ??
      (space.bottom >= space.top ? 'bottom' : 'top')
  }
  else if (fits[preferred]) {
    placement = preferred
  }
  else if (fits[OPPOSITE[preferred]]) {
    placement = OPPOSITE[preferred]
  }
  else {
    placement = FALLBACK_ORDER.reduce(
      (best, side) => (space[side] > space[best] ? side : best),
      FALLBACK_ORDER[0],
    )
  }

  const centerX = rect.left + rect.width / 2 - tooltip.width / 2
  const centerY = rect.top + rect.height / 2 - tooltip.height / 2

  let left = centerX
  let top = centerY
  switch (placement) {
    case 'top':
      top = rect.top - gap - tooltip.height
      break
    case 'bottom':
      top = rect.top + rect.height + gap
      break
    case 'left':
      left = rect.left - gap - tooltip.width
      break
    case 'right':
      left = rect.left + rect.width + gap
      break
  }

  const maxLeft = Math.max(margin, viewport.width - tooltip.width - margin)
  const maxTop = Math.max(margin, viewport.height - tooltip.height - margin)

  return {
    placement,
    left: Math.min(Math.max(left, margin), maxLeft),
    top: Math.min(Math.max(top, margin), maxTop),
  }
}

/** 生成圆角矩形路径片段，半径会自动收敛到合法范围 */
export function roundedRectPath(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): string {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2))
  const right = x + width
  const bottom = y + height
  return `M${x + r},${y} H${right - r} A${r},${r} 0 0 1 ${right},${y + r} V${bottom - r} A${r},${r} 0 0 1 ${right - r},${bottom} H${x + r} A${r},${r} 0 0 1 ${x},${bottom - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`
}
