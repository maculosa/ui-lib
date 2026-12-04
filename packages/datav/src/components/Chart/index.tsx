import VChart, { THEME_KEY } from 'vue-echarts'
import { graphic, use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart, RadarChart, ScatterChart } from 'echarts/charts'
import { DatasetComponent, TitleComponent, TooltipComponent, GraphicComponent, GridComponent, LegendComponent } from 'echarts/components'
import { computed, defineComponent, provide, shallowRef } from 'vue'
import type { CSSProperties, PropType } from 'vue'
import styles from './styles/index.module.css'
import type { LegendOption, TitleOption } from 'echarts/types/dist/shared'
import { DEFAULT_CHART_FONT_FAMILY, getChartThemeTokens, useChartTheme, type ChartThemeMode } from './theme'

export interface Props {
    data: Array<any>
    barWidth?: number
    type?: 'bar' | 'line' | 'scatter'
    title?: TitleOption
}

export interface Emits {
    (e: 'click'): void
    (e: 'dblclick'): void
}

use([
    BarChart,
    LineChart,
    RadarChart,
    ScatterChart,
    CanvasRenderer,
    DatasetComponent,
    GraphicComponent,
    GridComponent,
    LegendComponent,
    TitleComponent,
    TooltipComponent,
])

interface LegendOptions extends LegendOption {
    mapData?: Record<string, string>
}

interface SeriesType {
    type?: 'bar' | 'line' | 'scatter'
    name?: string
    color?: string | string[]
}

const toCssSize = (value?: number | string) => (typeof value === 'number' ? `${value}px` : value)

export default defineComponent({
    name: 'ChartComponent',
    components: {
        VChart
    },
    props: {
        title: {
            type: Object as PropType<TitleOption>,
            default: () => ({})
        },
        legend: {
            type: Object as PropType<LegendOptions>,
            default: () => ({})
        },
        triggerType: {
            type: String as PropType<'axis' | 'item' | 'items' | 'none'>,
            default: 'axis'
        },
        barWidth: {
            type: Number,
            default: 10
        },
        xAxis: {
            type: Object as PropType<Record<string, any>>,
            default: () => ({})
        },
        yAxis: {
            type: Object as PropType<Record<string, any>>,
            default: () => ({})
        },
        seriesType: {
            type: Array as PropType<SeriesType[]>,
            default: () => ([{ type: 'bar' }])
        },
        data: {
            type: Array as PropType<any[]>,
            required: true
        },
        /** 主题：跟随宿主页面（默认）、强制亮色或强制暗色 */
        theme: {
            type: String as PropType<ChartThemeMode>,
            default: 'auto'
        },
        /** 图表高度，数字按 px 处理；不传时由父容器决定 */
        height: {
            type: [Number, String] as PropType<number | string>,
            default: undefined
        },
        /** 图表最小高度；未传 height 时默认 240px 兜底 */
        minHeight: {
            type: [Number, String] as PropType<number | string>,
            default: undefined
        },
        /** 画布背景色，默认取主题 surface */
        background: {
            type: String,
            default: ''
        },
        /** 图表字体，默认跟随组件库字体栈 */
        fontFamily: {
            type: String,
            default: ''
        },
        /** 自定义色板，默认取主题色板 */
        palette: {
            type: Array as PropType<string[]>,
            default: () => []
        },
        /** 追加/覆盖 grid 配置，默认 containLabel 自适应 */
        grid: {
            type: Object as PropType<Record<string, any>>,
            default: () => ({})
        },
        /** 追加/覆盖 tooltip 配置，默认带主题色与 confine */
        tooltip: {
            type: Object as PropType<Record<string, any>>,
            default: () => ({})
        },
    },
    setup(props) {
        const resolvedTheme = useChartTheme(() => props.theme)
        provide(THEME_KEY, resolvedTheme)

        const chartRef = shallowRef()

        const tokens = computed(() => getChartThemeTokens(resolvedTheme.value))
        const palette = computed(() => (props.palette.length ? props.palette : tokens.value.palette))
        const fontFamily = computed(() => props.fontFamily || DEFAULT_CHART_FONT_FAMILY)
        const isHorizontal = computed(() => props.xAxis?.type === 'value' && props.yAxis?.type === 'category')
        const seriesList = computed<SeriesType[]>(() => {
            const value = props.seriesType as SeriesType[] | SeriesType | undefined
            if (Array.isArray(value)) return value
            return value ? [value] : []
        })
        const hasBarSeries = computed(() =>
            seriesList.value.some(item => (item.type ?? 'bar') === 'bar')
        )

        const resolveSeriesColor = (item: SeriesType, index: number) => {
            const fallback = palette.value[index % palette.value.length]
            if (Array.isArray(item.color)) {
                const [start, end] = item.color
                if (item.type === 'bar' && start && end) {
                    return new graphic.LinearGradient(
                        0,
                        0,
                        isHorizontal.value ? 1 : 0,
                        isHorizontal.value ? 0 : 1,
                        [
                            { offset: 0, color: start },
                            { offset: 1, color: end }
                        ]
                    )
                }
                return start || end || fallback
            }
            return item.color || fallback
        }

        const series = computed(() => {
            return seriesList.value.map((item, index) => {
                const type = item.type ?? 'bar'
                const result: Record<string, any> = {
                    type,
                    name: item.name
                }
                const color = resolveSeriesColor(item, index)
                if (color) {
                    result.color = color
                }
                if (type === 'bar') {
                    result.barWidth = props.barWidth
                    result.itemStyle = {
                        borderRadius: isHorizontal.value ? [0, 4, 4, 0] : [4, 4, 0, 0]
                    }
                } else if (type === 'line') {
                    result.symbol = 'circle'
                    result.symbolSize = 6
                    result.lineStyle = { width: 2 }
                } else if (type === 'scatter') {
                    result.symbolSize = 9
                }
                return result
            })
        })

        const hasTitle = computed(() => !!props.title?.text)
        const hasLegend = computed(() =>
            props.legend?.show !== false && series.value.some(item => !!item.name)
        )

        const title = computed(() => {
            const user = (props.title ?? {}) as TitleOption & { textStyle?: Record<string, any> }
            return {
                left: 8,
                top: 8,
                ...(hasLegend.value ? { width: '55%', overflow: 'truncate' } : {}),
                ...user,
                textStyle: {
                    color: tokens.value.text,
                    fontFamily: fontFamily.value,
                    fontSize: 14,
                    fontWeight: 600,
                    ...(user.textStyle ?? {})
                }
            }
        })

        const legend = computed(() => {
            const user = props.legend ?? {}
            const userTextStyle = (user as any).textStyle ?? {}
            const userFormatter = (user as any).formatter
            return {
                top: 8,
                right: 8,
                icon: 'roundRect',
                itemWidth: 10,
                itemHeight: 10,
                itemGap: 14,
                inactiveColor: tokens.value.textMuted,
                ...user,
                textStyle: {
                    color: tokens.value.textSecondary,
                    fontSize: 12,
                    fontFamily: fontFamily.value,
                    ...userTextStyle
                },
                formatter: userFormatter ?? ((name: string) => user.mapData?.[name] ?? name)
            }
        })

        const tooltip = computed(() => {
            const user = props.tooltip ?? {}
            const userTextStyle = (user as any).textStyle ?? {}
            const userAxisPointer = (user as any).axisPointer ?? {}
            return {
                trigger: props.triggerType === 'items' ? 'item' : props.triggerType,
                confine: true,
                backgroundColor: tokens.value.tooltipBackground,
                borderColor: tokens.value.tooltipBorder,
                borderWidth: 1,
                padding: [8, 12],
                extraCssText: 'border-radius: 8px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);',
                ...user,
                textStyle: {
                    color: tokens.value.tooltipText,
                    fontSize: 12,
                    fontFamily: fontFamily.value,
                    ...userTextStyle
                },
                axisPointer: {
                    lineStyle: {
                        color: tokens.value.axisLine,
                        width: 1,
                        ...(userAxisPointer.lineStyle ?? {})
                    },
                    shadowStyle: {
                        color: tokens.value.axisPointerShadow,
                        ...(userAxisPointer.shadowStyle ?? {})
                    },
                    ...userAxisPointer
                }
            }
        })

        const grid = computed(() => ({
            left: 8,
            right: 16,
            bottom: 8,
            top: hasTitle.value || hasLegend.value ? 52 : 16,
            containLabel: true,
            ...props.grid
        }))

        const buildAxis = (input: Record<string, any>, fallbackType: 'category' | 'value') => {
            const type = input.type ?? fallbackType
            const isValue = type === 'value'
            return {
                ...input,
                type,
                axisTick: {
                    show: false,
                    ...(input.axisTick ?? {})
                },
                axisLine: {
                    show: !isValue,
                    ...(input.axisLine ?? {}),
                    lineStyle: {
                        color: tokens.value.axisLine,
                        width: 1,
                        ...(input.axisLine?.lineStyle ?? {})
                    }
                },
                axisLabel: {
                    color: tokens.value.textSecondary,
                    fontSize: 12,
                    fontFamily: fontFamily.value,
                    margin: 10,
                    hideOverlap: true,
                    ...(input.axisLabel ?? {})
                },
                nameTextStyle: {
                    color: tokens.value.textMuted,
                    fontSize: 12,
                    fontFamily: fontFamily.value,
                    ...(input.nameTextStyle ?? {})
                },
                splitLine: {
                    show: isValue,
                    ...(input.splitLine ?? {}),
                    lineStyle: {
                        color: tokens.value.splitLine,
                        width: 1,
                        ...(input.splitLine?.lineStyle ?? {})
                    }
                },
                ...(isValue && !hasBarSeries.value && input.scale === undefined ? { scale: true } : {})
            }
        }

        const xAxis = computed(() => buildAxis(props.xAxis, 'category'))
        const yAxis = computed(() => buildAxis(props.yAxis, 'value'))

        const option = computed(() => ({
            color: palette.value,
            backgroundColor: props.background || tokens.value.background,
            textStyle: {
                color: tokens.value.text,
                fontFamily: fontFamily.value
            },
            animationDuration: 600,
            animationDurationUpdate: 400,
            animationEasing: 'cubicOut',
            title: title.value,
            tooltip: tooltip.value,
            legend: legend.value,
            grid: grid.value,
            xAxis: xAxis.value,
            yAxis: yAxis.value,
            series: series.value,
            dataset: {
                source: props.data
            }
        }))

        const chartStyle = computed<CSSProperties>(() => ({
            height: toCssSize(props.height),
            minHeight: toCssSize(props.minHeight ?? (props.height == null ? 240 : undefined))
        }))

        return () => (
            <v-chart
                ref={chartRef}
                autoresize
                class={styles.chart}
                style={chartStyle.value}
                option={option.value}
            />
        )
    }
})
