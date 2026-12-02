import type { ProTabsSize } from './types'

export interface ProTabsSizeTokens {
    /** 页签条最小高度 */
    barMinHeight: string
    /** card 页签高度 */
    cardTab: string
    /** line 页签高度 */
    lineTab: string
    /** 页签水平内边距 */
    tabPadding: string
    /** 页签间距 */
    gap: string
    /** 文案字号 */
    text: string
    /** 图标尺寸 */
    icon: string
    /** 关闭图标尺寸 */
    close: string
    /** 数字徽标尺寸 */
    badge: string
}

// 全部为字面量类名，保证 Tailwind 能在源码中被扫描到
export const proTabsSizeTokens: Record<ProTabsSize, ProTabsSizeTokens> = {
    small: {
        barMinHeight: 'bm:min-h-[32px]',
        cardTab: 'bm:h-7',
        lineTab: 'bm:self-stretch',
        tabPadding: 'bm:px-2.5',
        gap: 'bm:gap-0.5',
        text: 'bm:text-[13px]',
        icon: 'bm:text-[14px]',
        close: 'bm:text-[12px]',
        badge: 'bm:min-w-[16px] bm:h-[16px] bm:px-1 bm:text-[10px] bm:leading-[16px]',
    },
    medium: {
        barMinHeight: 'bm:min-h-[40px]',
        cardTab: 'bm:h-8',
        lineTab: 'bm:self-stretch',
        tabPadding: 'bm:px-3',
        gap: 'bm:gap-1',
        text: 'bm:text-sm',
        icon: 'bm:text-[16px]',
        close: 'bm:text-[14px]',
        badge: 'bm:min-w-[18px] bm:h-[18px] bm:px-1 bm:text-[11px] bm:leading-[18px]',
    },
    large: {
        barMinHeight: 'bm:min-h-[48px]',
        cardTab: 'bm:h-9',
        lineTab: 'bm:self-stretch',
        tabPadding: 'bm:px-4',
        gap: 'bm:gap-1.5',
        text: 'bm:text-[15px]',
        icon: 'bm:text-[18px]',
        close: 'bm:text-[16px]',
        badge: 'bm:min-w-[20px] bm:h-[20px] bm:px-1 bm:text-[12px] bm:leading-[20px]',
    },
}

/** 数字徽标溢出：超过阈值时显示 `${max}+` */
export function formatBadge(value: number, max: number | undefined): string {
    if (typeof max === 'number' && max >= 0 && value > max) return `${max}+`
    return String(value)
}

/** 生成 ARIA 可用的 DOM id 片段 */
export function sanitizeId(raw: string): string {
    return raw.replace(/[^a-zA-Z0-9_-]/g, '-')
}

/** 把 from 位置的元素移动到 to 位置，返回新数组 */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
    const next = [...list]
    if (from < 0 || from >= next.length || to < 0 || to >= next.length || from === to) return next
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    return next
}

/** 比较两次 key 顺序，得出单次移动的 from / to；不是单次移动时返回 null */
export function diffMove(prev: string[], next: string[]): { from: number; to: number } | null {
    if (prev.length !== next.length) return null
    const firstDiff = prev.findIndex((key, index) => key !== next[index])
    if (firstDiff === -1) return null
    const key = prev[firstDiff]
    const to = next.indexOf(key)
    if (to === -1 || to === firstDiff) return null
    const withoutKey = next.filter(item => item !== key)
    const prevWithoutKey = prev.filter(item => item !== key)
    if (withoutKey.length !== prevWithoutKey.length) return null
    if (withoutKey.some((item, index) => item !== prevWithoutKey[index])) return null
    return { from: firstDiff, to }
}
