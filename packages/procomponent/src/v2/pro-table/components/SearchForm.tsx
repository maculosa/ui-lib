import { computed, defineComponent, reactive, ref, watch, type PropType } from 'vue'
import { Search, RotateCcw, ChevronDown, ChevronUp } from '@lucide/vue'
import type { ProTableColumn, ProTableOption, ProTableSearchConfig } from '../types'
import { getSearchColumns } from '../utils/search'
import { QueryField } from './QueryField'

export const SearchForm = defineComponent({
  name: 'ProTableV2SearchForm',
  props: {
    /** 全部列配置 */
    columns: { type: Array as PropType<ProTableColumn[]>, required: true },
    /** 查询模型 */
    model: { type: Object as PropType<Record<string, unknown>>, required: true },
    /** 查询区配置 */
    config: { type: Object as PropType<ProTableSearchConfig>, default: () => ({}) },
    /** 当前网格列数 */
    gridCols: { type: Number, required: true },
    /** 查询 loading */
    loading: { type: Boolean, default: false },
  },
  emits: {
    submit: (_values: Record<string, unknown>) => true,
    reset: () => true,
    'update:model': (_values: Record<string, unknown>) => true,
  },
  setup(props, { emit, expose }) {
    const collapsed = ref(props.config.gridCollapsed !== false)
    const optionsMap = reactive<Record<string, ProTableOption[]>>({})
    const pendingRequests = new Set<string>()
    const loadedRequests = new Map<string, ProTableColumn['request']>()

    const searchColumns = computed(() => getSearchColumns(
      props.columns,
      props.config.sort ?? 'desc',
    ))
    const collapsedRows = computed(() => Math.max(1, props.config.gridCollapsedRows ?? 1))
    const canCollapse = computed(() => (
      props.config.showAdvancedButton !== false
      && searchColumns.value.length > props.gridCols * collapsedRows.value
    ))
    const visibleColumns = computed(() => {
      if (!collapsed.value || !canCollapse.value) return searchColumns.value
      return searchColumns.value.slice(0, props.gridCols * collapsedRows.value)
    })

    /**
     * 加载列远程选项。
     * @param columns 当前列
     */
    async function loadOptions(columns: ProTableColumn[]): Promise<void> {
      for (const column of columns) {
        if (!column.key || !column.request || pendingRequests.has(String(column.key))) continue
        const key = String(column.key)
        if (column.requestOnce !== false && loadedRequests.get(key) === column.request) continue
        pendingRequests.add(key)
        try {
          optionsMap[key] = await column.request()
          loadedRequests.set(key, column.request)
        } catch (error) {
          console.error(`[ProTableV2] load options failed for "${key}":`, error)
        } finally {
          pendingRequests.delete(key)
        }
      }
    }

    watch(() => props.columns, columns => void loadOptions(columns), { immediate: true, deep: true })

    /**
     * 更新单个字段并同步完整模型。
     * @param key 字段 key
     * @param value 新值
     */
    function updateValue(key: string, value: unknown): void {
      const next = { ...props.model, [key]: value }
      emit('update:model', next)
    }

    /** 提交当前查询；自定义 formRender 可能直接修改 model，因此提交时读取最新对象 */
    function submit(): void {
      const values = { ...props.model }
      emit('update:model', values)
      emit('submit', values)
    }

    /** 触发重置，默认值由父组件恢复 */
    function reset(): void {
      emit('reset')
    }

    expose({
      getModel: () => ({ ...props.model }),
      setModel: (values: Record<string, unknown>) => emit('update:model', { ...props.model, ...values }),
      submit,
      reset,
    })

    return () => (
      <form
        class="bm:rounded-xl bm:border bm:border-border bm:bg-card bm:p-4 bm:text-card-foreground bm:shadow-sm"
        onSubmit={event => {
          event.preventDefault()
          submit()
        }}
      >
        <div
          class="bm:grid bm:items-end bm:gap-x-4 bm:gap-y-3"
          style={{ gridTemplateColumns: `repeat(${props.gridCols}, minmax(0, 1fr))` }}
        >
          {visibleColumns.value.map(column => {
            const key = String(column.key)
            return (
              <div class="bm:flex bm:min-w-0 bm:flex-col bm:gap-1.5">
                <label class="bm:text-xs bm:font-medium bm:text-muted-foreground" for={`bm:query-${key}`}>
                  {typeof column.title === 'string' ? column.title : key}
                </label>
                <div id={`bm:query-${key}`}>
                  <QueryField
                    column={column}
                    value={props.model[key] as never}
                    model={props.model}
                    options={column.options ?? optionsMap[key] ?? []}
                    disabled={props.loading}
                    onUpdate:value={(value: unknown) => updateValue(key, value)}
                  />
                </div>
              </div>
            )
          })}
          <div class="bm:flex bm:items-center bm:justify-end bm:gap-2 bm:pb-0.5">
            {props.config.showResetButton !== false && (
              <button
                type="button"
                class="bm:inline-flex bm:h-9 bm:items-center bm:gap-1.5 bm:rounded-md bm:border bm:border-border bm:bg-background bm:px-3 bm:text-sm bm:font-medium bm:shadow-xs bm:transition-colors hover:bm:bg-accent hover:bm:text-accent-foreground focus-visible:bm:outline-none focus-visible:bm:ring-[3px] focus-visible:bm:ring-ring/40"
                onClick={reset}
              >
                <RotateCcw />
                {props.config.resetText ?? '重置'}
              </button>
            )}
            <button
              type="submit"
              disabled={props.loading}
              class="bm:inline-flex bm:h-9 bm:items-center bm:gap-1.5 bm:rounded-md bm:bg-primary bm:px-3 bm:text-sm bm:font-medium bm:text-primary-foreground bm:shadow-xs bm:transition-opacity hover:bm:opacity-90 focus-visible:bm:outline-none focus-visible:bm:ring-[3px] focus-visible:bm:ring-ring/40 disabled:bm:cursor-not-allowed disabled:bm:opacity-50"
            >
              <Search />
              {props.config.searchText ?? props.config.submitText ?? '查询'}
            </button>
            {canCollapse.value && (
              <button
                type="button"
                class="bm:inline-flex bm:h-9 bm:items-center bm:gap-1 bm:rounded-md bm:px-2 bm:text-sm bm:text-primary hover:bm:bg-accent focus-visible:bm:outline-none focus-visible:bm:ring-[3px] focus-visible:bm:ring-ring/40"
                aria-expanded={!collapsed.value}
                onClick={() => { collapsed.value = !collapsed.value }}
              >
                {collapsed.value ? <ChevronDown /> : <ChevronUp />}
                {collapsed.value ? '展开' : '收起'}
              </button>
            )}
          </div>
        </div>
      </form>
    )
  },
})
