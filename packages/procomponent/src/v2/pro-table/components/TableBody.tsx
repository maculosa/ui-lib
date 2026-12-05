import { computed, defineComponent, type PropType, type VNodeChild } from 'vue'
import {
  createColumnHelper,
  FlexRender,
  getCoreRowModel,
  getSortedRowModel,
  useVueTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/vue-table'
import type { ColumnWidthState, ResolvedColumn } from '../utils/columns'
import type { ProTableColumn, ProTableRowKey } from '../types'
import { isActionColumn, isIndexColumn, isSelectionColumn } from '../utils/columns'
import { resolveRowKey } from '../composables/useRowSelection'

/** 表格密度对应的单元格纵向 padding */
const DENSITY_CLASS = {
  small: 'bm:py-1.5',
  medium: 'bm:py-2.5',
  large: 'bm:py-3.5',
} as const

/** 表头高度 class */
const HEADER_DENSITY_CLASS = {
  small: 'bm:h-9',
  medium: 'bm:h-10',
  large: 'bm:h-11',
} as const

export const TableBody = defineComponent({
  name: 'ProTableV2TableBody',
  props: {
    /** 当前页/当前展示数据 */
    data: { type: Array as PropType<Record<string, unknown>[]>, required: true },
    /** 解析后的可见列 */
    columns: { type: Array as PropType<ResolvedColumn[]>, required: true },
    /** 行 key */
    rowKey: { type: [String, Function] as PropType<ProTableRowKey | undefined>, default: undefined },
    /** 选中 key 集合 */
    selectedKeys: { type: Array as PropType<(string | number)[]>, required: true },
    /** 是否多选 */
    selectable: { type: Boolean, default: false },
    /** 密度 */
    density: { type: String as PropType<keyof typeof DENSITY_CLASS>, default: 'large' },
    /** 是否显示边框 */
    bordered: { type: Boolean, default: false },
    /** 是否显示斑马纹 */
    striped: { type: Boolean, default: false },
    /** loading */
    loading: { type: Boolean, default: false },
    /** 空数据文本 */
    emptyText: { type: String, default: '暂无数据' },
    /** 列宽映射 */
    widths: { type: Object as PropType<ColumnWidthState>, required: true },
    /** 排序状态 */
    sorting: { type: Array as PropType<SortingState>, required: true },
    /** 是否由服务端处理排序 */
    manualSorting: { type: Boolean, default: false },
    /** 表格最小宽度 */
    minWidth: { type: Number, default: 0 },
    /** 自定义空态插槽 */
    empty: { type: null as unknown as PropType<() => VNodeChild>, default: null },
  },
  emits: {
    'update:selectedKeys': (_keys: (string | number)[]) => true,
    'update:sorting': (_sorting: SortingState) => true,
    'update:widths': (_widths: ColumnWidthState) => true,
    'resize-end': () => true,
  },
  setup(props, { emit, slots }) {
    const helper = createColumnHelper<Record<string, unknown>>()

    /**
     * 获取行 key。
     * @param row 行数据
     * @param index 下标
     * @returns row key
     */
    function rowKeyOf(row: Record<string, unknown>, index: number): string | number {
      return resolveRowKey(row, index, props.rowKey)
    }

    /**
     * 渲染单元格。
     * @param row 行数据
     * @param column 列声明
     * @param index 行下标
     * @returns VNode 内容
     */
    function renderCell(row: Record<string, unknown>, column: ProTableColumn, index: number): VNodeChild {
      if (isIndexColumn(column)) {
        const start = Number(column.index ?? 1)
        return start + index
      }
      const key = String(column.key ?? '')
      const value = row[key]
      if (typeof column.render === 'function') return column.render(row, index)
      if (typeof column.renderCell === 'function') return column.renderCell(value, row, index)
      if (slots[`cell-${key}`]) {
        return slots[`cell-${key}`]?.({ row, index, value, column })
      }
      if (value === null || value === undefined || value === '') return '-'
      if (Array.isArray(value)) return value.join(' / ')
      if (typeof value === 'boolean') return value ? '是' : '否'
      if (column.valueType === 'digit' || column.valueType === 'number' || typeof value === 'number') {
        return new Intl.NumberFormat('zh-CN').format(Number(value))
      }
      if (column.options?.length) {
        const option = column.options.find(item => item.value === value || String(item.value) === String(value))
        if (option) return option.label
      }
      return String(value)
    }

    /** TanStack 列定义 */
    const tanstackColumns = computed<ColumnDef<Record<string, unknown>, unknown>[]>(() => {
      return props.columns.map(({ key, column }) => {
        const special = isSelectionColumn(column) || isIndexColumn(column)
        const definition = special
          ? helper.display({ id: key })
          : helper.accessor(
              (row: Record<string, unknown>) => row[key],
              { id: key },
            )
        return {
          ...definition,
          id: key,
          size: props.widths[key] ?? column.width ?? (isSelectionColumn(column) ? 48 : column.minWidth) ?? 140,
          minSize: column.minWidth ?? (isSelectionColumn(column) ? 48 : 64),
          maxSize: column.maxWidth ?? 800,
          enableResizing: column.resizable !== false && !special,
          enableSorting: Boolean(column.sorter) && !isActionColumn(column) && !special,
          header: () => {
            if (isSelectionColumn(column)) {
              return (
                <input
                  type="checkbox"
                  class="bm:size-4 bm:accent-[var(--bm-primary)]"
                  checked={allSelected.value}
                  ref={(element: unknown) => {
                    if (element instanceof HTMLInputElement) element.indeterminate = partiallySelected.value
                  }}
                  aria-label="选择当前页全部行"
                  onChange={event => toggleAll((event.currentTarget as HTMLInputElement).checked)}
                  onClick={event => event.stopPropagation()}
                />
              )
            }
            return typeof column.title === 'function' ? column.title() : column.title ?? key
          },
          cell: ({ row }) => renderCell(row.original, column, row.index),
          meta: { proColumn: column },
        }
      })
    })

    /** TanStack 表格实例 */
    const table = useVueTable({
      get data() {
        return props.data
      },
      get columns() {
        return tanstackColumns.value
      },
      state: {
        get sorting() {
          return props.sorting
        },
        get columnSizing() {
          return props.widths
        },
      },
      enableColumnResizing: true,
      columnResizeMode: 'onChange',
      manualSorting: true,
      onSortingChange: updater => {
        const next = typeof updater === 'function' ? updater(props.sorting) : updater
        emit('update:sorting', next)
      },
      onColumnSizingChange: updater => {
        const next = typeof updater === 'function' ? updater(props.widths) : updater
        emit('update:widths', { ...next })
      },
      getCoreRowModel: getCoreRowModel(),
      getSortedRowModel: getSortedRowModel(),
    })

    /** 选中 key 集合 */
    const selectedSet = computed(() => new Set(props.selectedKeys))
    const allCurrentKeys = computed(() => props.data.map((row, index) => rowKeyOf(row, index)))
    const allSelected = computed(() => (
      allCurrentKeys.value.length > 0
      && allCurrentKeys.value.every(key => selectedSet.value.has(key))
    ))
    const partiallySelected = computed(() => (
      !allSelected.value && allCurrentKeys.value.some(key => selectedSet.value.has(key))
    ))

    /**
     * 全选/取消当前页。
     * @param checked 是否选中
     */
    function toggleAll(checked: boolean): void {
      const next = new Set(props.selectedKeys)
      allCurrentKeys.value.forEach(key => {
        if (checked) next.add(key)
        else next.delete(key)
      })
      emit('update:selectedKeys', [...next])
    }

    /**
     * 切换单行选择。
     * @param key 行 key
     * @param checked 是否选中
     */
    function toggleRow(key: string | number, checked: boolean): void {
      const next = new Set(props.selectedKeys)
      if (checked) next.add(key)
      else next.delete(key)
      emit('update:selectedKeys', [...next])
    }

    /**
     * 计算固定列偏移。
     * @param columnId 列 id
     * @param side 固定方向
     * @returns CSS left/right
     */
    function fixedOffset(columnId: string, side: 'left' | 'right'): number {
      const visible = table.getVisibleLeafColumns()
      const index = visible.findIndex(column => column.id === columnId)
      const candidates = side === 'left' ? visible.slice(0, index) : visible.slice(index + 1)
      return candidates.reduce((sum, column) => sum + column.getSize(), 0)
    }

    /**
     * 获取列固定方向。
     * @param columnId 列 id
     * @returns left/right/null
     */
    function fixedSide(columnId: string): 'left' | 'right' | null {
      const column = props.columns.find(item => item.key === columnId)?.column
      if (column && isSelectionColumn(column)) return 'left'
      return props.columns.find(item => item.key === columnId)?.fixed ?? null
    }

    return () => {
      const rows = table.getRowModel().rows
      const leafColumns = table.getVisibleLeafColumns()
      return (
        <div class="bm:relative bm:w-full bm:overflow-auto bm:rounded-lg bm:border bm:border-border bm:bg-background" style={{ maxHeight: '100%' }}>
          <table
            class={`bm:w-full bm:border-collapse bm:text-sm bm:text-foreground ${props.bordered ? 'bm:border bm:border-border' : ''}`}
            style={{ minWidth: `${Math.max(props.minWidth, leafColumns.reduce((sum, column) => sum + column.getSize(), 0))}px` }}
          >
            <thead class="bm:sticky bm:top-0 bm:z-20 bm:bg-muted/70 bm:backdrop-blur">
              {table.getHeaderGroups().map(headerGroup => (
                <tr class="bm:border-b bm:border-border">
                  {headerGroup.headers.map(header => {
                    const side = fixedSide(header.column.id)
                    const sorting = header.column.getIsSorted()
                    const canSort = header.column.getCanSort()
                    return (
                      <th
                        key={header.id}
                        class={`bm:relative bm:whitespace-nowrap bm:px-3 bm:text-left bm:text-xs bm:font-medium bm:text-muted-foreground ${HEADER_DENSITY_CLASS[props.density]} ${props.bordered ? 'bm:border-r bm:border-border' : ''} ${side ? 'bm:sticky bm:z-30 bm:bg-muted' : ''}`}
                        style={{
                          width: `${header.getSize()}px`,
                          minWidth: `${header.column.columnDef.minSize}px`,
                          maxWidth: `${header.column.columnDef.maxSize}px`,
                          ...(side === 'left' ? { left: `${fixedOffset(header.column.id, 'left')}px` } : {}),
                          ...(side === 'right' ? { right: `${fixedOffset(header.column.id, 'right')}px` } : {}),
                        }}
                        onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                        onKeydown={canSort ? (event: KeyboardEvent) => {
                          if (event.key !== 'Enter' && event.key !== ' ') return
                          event.preventDefault()
                          header.column.getToggleSortingHandler()?.(event)
                        } : undefined}
                        tabindex={canSort ? 0 : undefined}
                        aria-sort={sorting === 'asc' ? 'ascending' : sorting === 'desc' ? 'descending' : canSort ? 'none' : undefined}
                      >
                        <span class={canSort ? 'bm:cursor-pointer bm:select-none hover:bm:text-foreground' : undefined}>
                          {header.isPlaceholder ? null : <FlexRender render={header.column.columnDef.header} props={header.getContext()} />}
                          {sorting === 'asc' ? ' ↑' : sorting === 'desc' ? ' ↓' : ''}
                        </span>
                        {header.column.getCanResize() && (
                          <span
                            role="separator"
                            tabindex={0}
                            aria-orientation="vertical"
                            aria-valuenow={header.getSize()}
                            aria-valuemin={header.column.columnDef.minSize}
                            aria-valuemax={header.column.columnDef.maxSize}
                            aria-label={`调整${typeof props.columns.find(item => item.key === header.column.id)?.column.title === 'string' ? props.columns.find(item => item.key === header.column.id)?.column.title : header.column.id}列宽`}
                            onKeydown={(event: KeyboardEvent) => {
                              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
                              event.preventDefault()
                              event.stopPropagation()
                              const delta = event.key === 'ArrowLeft' ? -10 : 10
                              const min = Number(header.column.columnDef.minSize ?? 64)
                              const max = Number(header.column.columnDef.maxSize ?? 800)
                              const next = Math.min(max, Math.max(min, header.getSize() + delta))
                              emit('update:widths', { ...props.widths, [header.column.id]: next })
                            }}
                            class="bm:absolute bm:right-0 bm:top-0 bm:h-full bm:w-1.5 bm:cursor-col-resize bm:touch-none bm:select-none hover:bm:bg-primary/30"
                            onMousedown={header.getResizeHandler()}
                            onTouchstart={header.getResizeHandler()}
                            onDblclick={(event: MouseEvent) => {
                              event.stopPropagation()
                              const next = { ...props.widths }
                              delete next[header.column.id]
                              emit('update:widths', next)
                              emit('resize-end')
                            }}
                            onClick={event => event.stopPropagation()}
                          />
                        )}
                      </th>
                    )
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => {
                const original = row.original
                const key = rowKeyOf(original, rowIndex)
                const checked = selectedSet.value.has(key)
                return (
                  <tr
                    key={String(key)}
                    class={`bm:border-b bm:border-border/70 bm:transition-colors hover:bm:bg-muted/50 ${props.striped && rowIndex % 2 === 1 ? 'bm:bg-muted/30' : ''}`}
                  >
                    {row.getVisibleCells().map(cell => {
                      const side = fixedSide(cell.column.id)
                      const column = props.columns.find(item => item.key === cell.column.id)?.column
                      const align = column?.align ?? 'left'
                      const isSelection = Boolean(column && isSelectionColumn(column))
                      return (
                        <td
                          key={cell.id}
                          class={`bm:px-3 bm:align-middle ${DENSITY_CLASS[props.density]} ${props.bordered ? 'bm:border-r bm:border-border' : ''} ${side ? 'bm:sticky bm:z-10 bm:bg-card' : ''}`}
                          style={{
                            width: `${cell.column.getSize()}px`,
                            ...(side === 'left' ? { left: `${fixedOffset(cell.column.id, 'left')}px` } : {}),
                            ...(side === 'right' ? { right: `${fixedOffset(cell.column.id, 'right')}px` } : {}),
                            textAlign: align,
                          }}
                        >
                          {isSelection ? (
                            <input
                              type="checkbox"
                              class="bm:size-4 bm:accent-[var(--bm-primary)]"
                              checked={checked}
                              aria-label={`选择第 ${rowIndex + 1} 行`}
                              onChange={event => {
                                toggleRow(key, (event.currentTarget as HTMLInputElement).checked)
                              }}
                            />
                          ) : <FlexRender render={cell.column.columnDef.cell} props={cell.getContext()} />}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
              {rows.length === 0 && !props.loading && (
                <tr>
                  <td colspan={leafColumns.length || 1} class="bm:h-40 bm:text-center bm:text-sm bm:text-muted-foreground">
                    {props.empty?.() ?? props.emptyText}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {props.loading && (
            <div class="bm:absolute bm:inset-0 bm:z-40 bm:grid bm:place-items-center bm:bg-background/60 bm:backdrop-blur-[1px]" aria-live="polite">
              <div class="bm:flex bm:items-center bm:gap-2 bm:rounded-full bm:border bm:border-border bm:bg-card bm:px-4 bm:py-2 bm:text-sm bm:shadow-sm">
                <span class="bm:size-4 bm:animate-spin bm:rounded-full bm:border-2 bm:border-primary bm:border-t-transparent" />
                加载中...
              </div>
            </div>
          )}
        </div>
      )
    }
  },
})
