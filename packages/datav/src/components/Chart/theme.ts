import { computed, onBeforeUnmount, onMounted, ref, watch, type ComputedRef } from 'vue'

export type ChartThemeMode = 'light' | 'dark' | 'auto'
export type ResolvedChartTheme = 'light' | 'dark'

export const DEFAULT_CHART_FONT_FAMILY =
    "'DM Sans', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', system-ui, -apple-system, sans-serif"

export interface ChartThemeTokens {
    background: string
    text: string
    textSecondary: string
    textMuted: string
    axisLine: string
    splitLine: string
    tooltipBackground: string
    tooltipBorder: string
    tooltipText: string
    axisPointerShadow: string
    palette: string[]
}

export const CHART_THEME_TOKENS: Record<ResolvedChartTheme, ChartThemeTokens> = {
    light: {
        background: '#fbfaf6',
        text: '#1c1a15',
        textSecondary: '#57534a',
        textMuted: '#6c675b',
        axisLine: '#d5cfbf',
        splitLine: 'rgba(28, 26, 21, 0.08)',
        tooltipBackground: 'rgba(251, 250, 246, 0.98)',
        tooltipBorder: '#dfdacc',
        tooltipText: '#1c1a15',
        axisPointerShadow: 'rgba(28, 26, 21, 0.06)',
        palette: ['#f04e23', '#2f6bff', '#e8a013', '#7cb518', '#d6409f', '#2f9e8f', '#7c5cff', '#8a8677'],
    },
    dark: {
        background: '#1c1a16',
        text: '#f0ede3',
        textSecondary: '#b5b1a2',
        textMuted: '#979280',
        axisLine: '#3e392d',
        splitLine: 'rgba(240, 237, 227, 0.08)',
        tooltipBackground: 'rgba(28, 26, 22, 0.98)',
        tooltipBorder: '#3e392d',
        tooltipText: '#f0ede3',
        axisPointerShadow: 'rgba(240, 237, 227, 0.06)',
        palette: ['#ff6a3d', '#6b93ff', '#f0b429', '#a3d65c', '#f06bc0', '#4fc3e0', '#a78bfa', '#b5b1a2'],
    },
}

export function getChartThemeTokens(theme: ResolvedChartTheme): ChartThemeTokens {
    return CHART_THEME_TOKENS[theme]
}

function readDocumentDark(): boolean {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return false
    }

    const scheme = window.getComputedStyle(document.documentElement).getPropertyValue('color-scheme')

    if (scheme.includes('dark')) {
        return true
    }

    if (scheme.includes('light')) {
        return false
    }

    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
}

/**
 * Resolve `theme="auto"` against the host page:
 * 1. the computed `color-scheme` of <html> (works with `.dark` class toggles),
 * 2. `prefers-color-scheme` as a fallback,
 * and keep it in sync when either changes.
 */
export function useChartTheme(mode: () => ChartThemeMode): ComputedRef<ResolvedChartTheme> {
    const resolve = (): boolean => {
        const value = mode()
        if (value === 'dark') return true
        if (value === 'light') return false
        return readDocumentDark()
    }

    const isDark = ref(resolve())
    let mediaQuery: MediaQueryList | undefined
    let observer: MutationObserver | undefined

    const sync = () => {
        isDark.value = resolve()
    }

    onMounted(() => {
        if (typeof window === 'undefined' || typeof document === 'undefined') {
            return
        }

        mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
        mediaQuery.addEventListener?.('change', sync)
        observer = new MutationObserver(sync)
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class', 'style', 'data-theme', 'data-color-scheme'],
        })
        sync()
    })

    onBeforeUnmount(() => {
        mediaQuery?.removeEventListener?.('change', sync)
        observer?.disconnect()
    })

    watch(mode, sync, { flush: 'post' })

    return computed(() => (isDark.value ? 'dark' : 'light'))
}
