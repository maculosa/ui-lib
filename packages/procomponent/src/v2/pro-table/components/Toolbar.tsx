import { defineComponent, ref, type PropType, type VNodeChild } from 'vue'
import {
  ArrowUpDown,
  Download,
  Filter,
  Maximize2,
  Minimize2,
  Plus,
  Printer,
  RefreshCw,
  Trash2,
  Upload,
} from '@lucide/vue'
import type {
  ColumnSettingState,
  ProTableColumn,
  ProTableToolbarConfig,
} from '../types'
import { isActionColumn } from '../utils/columns'
import { closePopoverOnEscape } from '../utils/accessibility'
import { ColumnSettingsPanel } from './ColumnSettingsPanel'

/** 工具栏排序状态 */
export interface ToolbarSortState {
  /** 排序字段 */
  key: string
  /** 排序方向 */
  order: 'ascend' | 'descend'
}

/** 表格密度 */
export type TableDensity = 'small' | 'medium' | 'large'

export const ProTableToolbar = defineComponent({
  name: 'ProTableV2Toolbar',
  props: {
    /** 标题 */
    title: { type: String, default: '数据列表' },
    /** 合并后的工具栏配置 */
    config: { type: Object as PropType<ProTableToolbarConfig>, required: true },
    /** 当前全部列 */
    columns: { type: Array as PropType<ProTableColumn[]>, required: true },
    /** 列设置状态 */
    columnState: { type: Object as PropType<ColumnSettingState | null>, default: null },
    /** 声明顺序 */
    declaredOrder: { type: Array as PropType<string[]>, required: true },
    /** 当前密度 */
    density: { type: String as PropType<TableDensity>, required: true },
    /** 是否全屏 */
    fullscreen: { type: Boolean, default: false },
    /** 加载态 */
    loading: { type: Boolean, default: false },
    /** 是否有选中行 */
    hasSelection: { type: Boolean, default: false },
    /** 当前排序 */
    sortState: { type: Object as PropType<ToolbarSortState | null>, default: null },
    /** 当前筛选 */
    filterState: { type: Object as PropType<Record<string, unknown>>, required: true },
    /** 额外插槽 */
    tools: { type: null as unknown as PropType<() => VNodeChild>, default: null },
    /** 右侧额外插槽 */
    extra: { type: null as unknown as PropType<() => VNodeChild>, default: null },
  },
  emits: {
    refresh: () => true,
    create: () => true,
    delete: () => true,
    export: () => true,
    print: () => true,
    import: (_file: File) => true,
    'update:density': (_density: TableDensity) => true,
    'update:fullscreen': (_value: boolean) => true,
    sort: (_state: ToolbarSortState | null) => true,
    filter: (_state: Record<string, unknown>) => true,
    'update:columnState': (_state: ColumnSettingState | null) => true,
  },
  setup(props, { emit }) {
    const sortOpen = ref(false)
    const filterOpen = ref(false)
    const sortTrigger = ref<HTMLButtonElement | null>(null)
    const filterTrigger = ref<HTMLButtonElement | null>(null)
    const importInput = ref<HTMLInputElement | null>(null)
    const filterDraft = ref<Record<string, unknown>>({ ...props.filterState })

    /** 可参与排序/筛选的文本数据列 */
    const candidates = () => props.columns.filter(column => (
      column.key
      && column.type !== 'selection'
      && column.type !== 'index'
      && !isActionColumn(column)
      && typeof column.title === 'string'
    ))

    /**
     * 切换排序字段与方向。
     * @param column 目标列
     */
    function toggleSort(column: ProTableColumn): void {
      const key = String(column.key)
      if (props.sortState?.key !== key) {
        emit('sort', { key, order: 'ascend' })
        return
      }
      emit('sort', props.sortState.order === 'ascend'
        ? { key, order: 'descend' }
        : null)
    }

    /**
     * 更新筛选草稿。
     * @param key 字段 key
     * @param value 筛选值
     */
    function updateFilter(key: string, value: unknown): void {
      filterDraft.value = { ...filterDraft.value, [key]: value }
    }

    /** 应用筛选并关闭弹层 */
    function applyFilters(): void {
      emit('filter', { ...filterDraft.value })
      filterOpen.value = false
    }

    /** 清除全部筛选 */
    function clearFilters(): void {
      filterDraft.value = {}
      emit('filter', {})
      filterOpen.value = false
    }

    /**
     * 处理导入文件。
     * @param event 文件输入事件
     */
    function handleImport(event: Event): void {
      const input = event.currentTarget as HTMLInputElement
      const file = input.files?.[0]
      if (file) emit('import', file)
      input.value = ''
    }

    /** 通用图标按钮样式 */
    const iconClass = 'bm:inline-flex bm:size-9 bm:items-center bm:justify-center bm:rounded-md bm:border bm:border-border bm:bg-background bm:text-muted-foreground hover:bm:bg-accent hover:bm:text-accent-foreground focus-visible:bm:outline-none focus-visible:bm:ring-[3px] focus-visible:bm:ring-ring/40 disabled:bm:opacity-50'

    return () => (
      <div class="bm:flex bm:flex-wrap bm:items-center bm:justify-between bm:gap-3">
        <div class="bm:flex bm:min-w-0 bm:items-center bm:gap-2">
          <h3 class="bm:truncate bm:text-base bm:font-semibold bm:text-foreground">{props.title}</h3>
          {props.tools?.()}
        </div>
        <div class="bm:flex bm:flex-wrap bm:items-center bm:justify-end bm:gap-2">
          {props.config.create && (
            <button
              type="button"
              aria-label="新建"
              class="bm:inline-flex bm:h-9 bm:items-center bm:gap-1.5 bm:rounded-md bm:bg-primary bm:px-3 bm:text-sm bm:font-medium bm:text-primary-foreground hover:bm:opacity-90 focus-visible:bm:outline-none focus-visible:bm:ring-[3px] focus-visible:bm:ring-ring/40"
              onClick={() => emit('create')}
            >
              <Plus /> {props.config.createLabel ?? '新增'}
            </button>
          )}
          {props.config.delete && (
            <button
              type="button"
              class={iconClass}
              aria-label={props.config.deleteLabel ?? '删除选中行'}
              disabled={!props.hasSelection}
              onClick={() => emit('delete')}
            >
              <Trash2 />
            </button>
          )}
          {props.config.export && (
            <button type="button" class={iconClass} aria-label="导出数据" onClick={() => emit('export')}>
              <Download />
            </button>
          )}
          {props.config.print && (
            <button type="button" class={iconClass} aria-label="打印" onClick={() => emit('print')}>
              <Printer />
            </button>
          )}
          {props.config.import && (
            <>
              <button type="button" class={iconClass} aria-label="导入数据" onClick={() => importInput.value?.click()}>
                <Upload />
              </button>
              <input
                ref={importInput}
                type="file"
                class="bm:hidden"
                accept={props.config.importAccept}
                onChange={handleImport}
              />
            </>
          )}
          {props.config.reload !== false && (
            <button
              type="button"
              class={iconClass}
              aria-label="刷新表格"
              disabled={props.loading}
              onClick={() => emit('refresh')}
            >
              <RefreshCw class={props.loading ? 'bm:animate-spin' : undefined} />
            </button>
          )}
          {props.config.density && (
            <select
              class="bm:h-9 bm:rounded-md bm:border bm:border-border bm:bg-background bm:px-2 bm:text-sm bm:text-foreground"
              aria-label="表格密度"
              value={props.density}
              onChange={event => emit('update:density', (event.currentTarget as HTMLSelectElement).value as TableDensity)}
            >
              <option value="small">紧凑</option>
              <option value="medium">默认</option>
              <option value="large">宽松</option>
            </select>
          )}
          {props.config.sort && (
            <div class="bm:relative">
              <button
                ref={sortTrigger}
                type="button"
                class={iconClass}
                aria-label="表格排序"
                aria-expanded={sortOpen.value}
                onKeydown={(event: KeyboardEvent) => closePopoverOnEscape(event, sortTrigger.value, () => { sortOpen.value = false })}
                onClick={() => { sortOpen.value = !sortOpen.value }}
              >
                <ArrowUpDown />
              </button>
              {sortOpen.value && (
                <div
                  class="bm:absolute bm:right-0 bm:top-11 bm:z-50 bm:w-56 bm:rounded-md bm:border bm:border-border bm:bg-popover bm:p-1 bm:shadow-lg"
                  onKeydown={(event: KeyboardEvent) => closePopoverOnEscape(event, sortTrigger.value, () => { sortOpen.value = false })}
                >
                  {candidates().map(column => {
                    const key = String(column.key)
                    const active = props.sortState?.key === key
                    return (
                      <button
                        type="button"
                        class={`bm:flex bm:w-full bm:items-center bm:justify-between bm:rounded bm:px-3 bm:py-2 bm:text-left bm:text-sm hover:bm:bg-accent ${active ? 'bm:text-primary' : ''}`}
                        onClick={() => toggleSort(column)}
                      >
                        <span>{typeof column.title === 'string' ? column.title : key}</span>
                        <span class="bm:text-xs">{active ? props.sortState?.order : '未排序'}</span>
                      </button>
                    )
                  })}
                  {props.sortState && (
                    <button
                      type="button"
                      class="bm:mt-1 bm:w-full bm:border-t bm:border-border bm:px-3 bm:py-2 bm:text-left bm:text-xs bm:text-muted-foreground hover:bm:bg-accent"
                      onClick={() => { emit('sort', null); sortOpen.value = false }}
                    >
                      清除排序
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
          {props.config.filter && (
            <div class="bm:relative">
              <button
                ref={filterTrigger}
                type="button"
                class={iconClass}
                aria-label="表格筛选"
                aria-expanded={filterOpen.value}
                onKeydown={(event: KeyboardEvent) => closePopoverOnEscape(event, filterTrigger.value, () => { filterOpen.value = false })}
                onClick={() => { filterDraft.value = { ...props.filterState }; filterOpen.value = !filterOpen.value }}
              >
                <Filter />
              </button>
              {filterOpen.value && (
                <div
                  class="bm:absolute bm:right-0 bm:top-11 bm:z-50 bm:w-72 bm:rounded-md bm:border bm:border-border bm:bg-popover bm:p-3 bm:shadow-lg"
                  onKeydown={(event: KeyboardEvent) => closePopoverOnEscape(event, filterTrigger.value, () => { filterOpen.value = false })}
                >
                  <div class="bm:flex bm:max-h-80 bm:flex-col bm:gap-3 bm:overflow-y-auto">
                    {candidates().map(column => {
                      const key = String(column.key)
                      return (
                        <label class="bm:flex bm:flex-col bm:gap-1 bm:text-xs bm:text-muted-foreground">
                          {typeof column.title === 'string' ? column.title : key}
                          <input
                            class="bm:h-9 bm:rounded-md bm:border bm:border-input bm:bg-background bm:px-3 bm:text-sm bm:text-foreground"
                            value={String(filterDraft.value[key] ?? '')}
                            onInput={event => updateFilter(key, (event.currentTarget as HTMLInputElement).value)}
                          />
                        </label>
                      )
                    })}
                  </div>
                  <div class="bm:mt-3 bm:flex bm:justify-end bm:gap-2">
                    <button type="button" class="bm:rounded-md bm:px-3 bm:py-1.5 bm:text-sm hover:bm:bg-accent" onClick={clearFilters}>清除</button>
                    <button type="button" class="bm:rounded-md bm:bg-primary bm:px-3 bm:py-1.5 bm:text-sm bm:text-primary-foreground" onClick={applyFilters}>应用</button>
                  </div>
                </div>
              )}
            </div>
          )}
          {props.config.columnSetting !== false && (
            <ColumnSettingsPanel
              columns={props.columns}
              state={props.columnState}
              declaredOrder={props.declaredOrder}
              onApply={state => emit('update:columnState', state)}
            />
          )}
          {props.config.fullscreen && (
            <button
              type="button"
              class={iconClass}
              aria-label={props.fullscreen ? '退出全屏' : '全屏表格'}
              onClick={() => emit('update:fullscreen', !props.fullscreen)}
            >
              {props.fullscreen ? <Minimize2 /> : <Maximize2 />}
            </button>
          )}
          {props.extra?.()}
        </div>
      </div>
    )
  },
})
