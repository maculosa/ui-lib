import {
  computed,
  defineComponent,
  onMounted,
  onUnmounted,
  ref,
  watch,
  type PropType,
  type VNodeChild,
} from 'vue'
import { useElementSize, useWindowSize } from '@vueuse/core'
import type { SortingState } from '@tanstack/vue-table'
import type {
  ProTableColumn,
  ProTableV2Instance,
  ProTablePagination,
  ProTableRequest,
  ProTableSearchConfig,
  ProTableSorter,
  ProTableToolbarConfig,
  ProTableV2Props,
} from './types'
import { resolveColumns, type ColumnWidthState } from './utils/columns'
import { compactSearchValues, createSearchModel, resolveSearchGridCols } from './utils/search'
import { useProTableData } from './composables/useProTableData'
import { areSelectedKeysEqual, useRowSelection } from './composables/useRowSelection'
import { useColumnPreferences } from './composables/useColumnPreferences'
import { useColumnStorageKey } from './composables/useColumnStorageKey'
import { SearchForm } from './components/SearchForm'
import { ProTableToolbar, type TableDensity, type ToolbarSortState } from './components/Toolbar'
import { TableBody } from './components/TableBody'
import { TablePagination } from './components/Pagination'

/**
 * 将 TanStack 排序状态转换为 v1 request 排序参数。
 * @param sorting TanStack sorting
 * @returns ProTable sorter
 */
function toRequestSorter(sorting: SortingState): ProTableSorter | null {
  const first = sorting[0]
  if (!first) return null
  return {
    columnKey: first.id,
    order: first.desc ? 'descend' : 'ascend',
  }
}

const ProTableV2Impl = defineComponent({
  name: 'ProTableV2',
  props: {
    columns: { type: Array as PropType<ProTableColumn[]>, default: () => [] },
    data: { type: Array as PropType<any[]>, default: undefined },
    remote: { type: Boolean, default: false },
    request: { type: Function as PropType<ProTableRequest>, default: undefined },
    params: { type: Object as PropType<Record<string, unknown>>, default: undefined },
    searchModel: { type: Object as PropType<Record<string, unknown>>, default: undefined },
    search: { type: [Boolean, Object] as PropType<false | ProTableSearchConfig>, default: undefined },
    title: { type: String, default: '数据列表' },
    toolbar: { type: Object as PropType<ProTableToolbarConfig>, default: () => ({}) },
    toolbarConfig: { type: Object as PropType<ProTableToolbarConfig>, default: () => ({}) },
    columnStorageKey: { type: String, default: '' },
    rowKey: { type: [String, Function] as PropType<ProTableV2Props['rowKey']>, default: undefined },
    pagination: { type: [Boolean, Object] as PropType<false | ProTablePagination>, default: undefined },
    loading: { type: Boolean, default: false },
    size: { type: String as PropType<TableDensity>, default: 'large' },
    bordered: { type: Boolean, default: false },
    striped: { type: Boolean, default: false },
    simple: { type: Boolean, default: true },
    height: { type: Number, default: undefined },
    scrollX: { type: Number, default: undefined },
    autoFlex: { type: Boolean, default: false },
    emptyText: { type: String, default: '暂无数据' },
    preserveSelectedRowKeys: { type: Boolean, default: false },
    checkedRowKeys: { type: Array as PropType<(string | number)[]>, default: undefined },
    defaultCheckedRowKeys: { type: Array as PropType<(string | number)[]>, default: () => [] },
  },
  emits: {
    submit: (_values: Record<string, unknown>) => true,
    reset: (_values?: Record<string, unknown>) => true,
    'update:searchModel': (_values: Record<string, unknown>) => true,
    'update:checkedRowKeys': (_keys: (string | number)[]) => true,
    create: () => true,
    delete: (_keys: (string | number)[]) => true,
    exportData: (_params: Record<string, unknown>) => true,
    print: () => true,
    import: (_file: File) => true,
    loadData: (_page: number) => true,
    'update:page': (_page: number) => true,
    'update:pageSize': (_pageSize: number) => true,
    'update:sorter': (_sorter: ProTableSorter | null) => true,
  },
  setup(props, { emit, expose, slots, attrs }) {
    const rootRef = ref<HTMLElement | null>(null)
    const { width: containerWidth } = useElementSize(rootRef)
    const { width: windowWidth } = useWindowSize()
    const innerColumns = ref<ProTableColumn[]>([...props.columns])
    watch(() => props.columns, columns => { innerColumns.value = Array.isArray(columns) ? [...columns] : [] }, { deep: true })

    const columnsRef = computed(() => innerColumns.value)
    const resolveStorageKey = useColumnStorageKey(() => props.columnStorageKey || String(attrs.id ?? ''))
    const storageKey = computed(resolveStorageKey)
    const preferences = useColumnPreferences(columnsRef, storageKey)
    const visibleColumns = computed(() => resolveColumns(innerColumns.value, preferences.settingState.value))
    const toolbarColumns = computed(() => innerColumns.value.filter(column => !column.hideInTable))

    const initialSearchModel = { ...(props.searchModel ?? {}) }
    const searchConfig = computed<ProTableSearchConfig>(() => (
      props.search && typeof props.search === 'object' ? props.search : {}
    ))
    /** 初始值与重置值：默认值优先级最低，当前 params 高于默认值，初始 searchModel 更高 */
    const searchDefaults = computed(() => ({
      ...(searchConfig.value.defaultValue ?? {}),
      ...(props.params ?? {}),
      ...initialSearchModel,
    }))
    const searchValues = ref<Record<string, unknown>>(
      createSearchModel(innerColumns.value, searchDefaults.value),
    )
    let previousParams: Record<string, unknown> = { ...(props.params ?? {}) }
    watch(() => props.params, params => {
      const next = { ...searchValues.value }
      // 仅移除上一份 params 提供、且新 params 已删除的字段，保留用户其他输入
      Object.keys(previousParams).forEach(key => {
        if (!(key in (params ?? {})) && next[key] === previousParams[key]) delete next[key]
      })
      Object.assign(next, params ?? {})
      searchValues.value = createSearchModel(innerColumns.value, {
        ...(props.searchModel ?? {}),
        ...(searchConfig.value.defaultValue ?? {}),
        ...next,
      })
      previousParams = { ...(params ?? {}) }
    }, { deep: true })
    watch(() => props.searchModel, model => {
      searchValues.value = createSearchModel(innerColumns.value, {
        ...(searchConfig.value.defaultValue ?? {}),
        ...(props.params ?? {}),
        ...(model ?? {}),
      })
    }, { deep: true })


    const paginationState = ref<{ current: number; pageSize: number; itemCount?: number }>({
      current: 1,
      pageSize: 10,
      itemCount: undefined,
    })
    watch(() => props.pagination, pagination => {
      if (!pagination || typeof pagination !== 'object') return
      const nextPage = pagination.page ?? pagination.current
      paginationState.value = {
        current: nextPage ?? paginationState.value.current,
        pageSize: pagination.pageSize ?? paginationState.value.pageSize,
        itemCount: props.request
          ? paginationState.value.itemCount
          : pagination.itemCount,
      }
    }, { immediate: true, deep: true })

    const sorting = ref<SortingState>([])
    const toolbarSort = ref<ToolbarSortState | null>(null)
    const toolbarFilters = ref<Record<string, unknown>>({})
    const sorter = computed<ProTableSorter | null>(() => (
      toolbarSort.value
        ? { columnKey: toolbarSort.value.key, order: toolbarSort.value.order }
        : toRequestSorter(sorting.value)
    ))
    /** 查询模型中的空值优先于同名 params，避免用户清空后底层参数又将其恢复 */
    const query = computed(() => {
      const values = { ...(props.params ?? {}) }
      Object.entries(searchValues.value).forEach(([key, value]) => {
        const empty = value === '' || value == null || (Array.isArray(value) && value.length === 0)
        if (empty) delete values[key]
        else values[key] = value
      })
      return compactSearchValues(values)
    })
    const requestRef = computed(() => props.request)
    const { rows, requestLoading, error: requestError, runRequest, setTableData: setRequestRows } = useProTableData({
      request: requestRef,
      query,
      pagination: paginationState,
      sorter,
      filters: toolbarFilters,
    })
    const innerData = ref<Record<string, unknown>[]>([])
    watch(() => props.data, data => {
      if (!props.request) innerData.value = Array.isArray(data) ? [...data] : []
    }, { immediate: true, deep: true })
    const tableData = computed(() => props.request ? rows.value : innerData.value)
    const paginationEnabled = computed(() => props.pagination !== false)
    /** 显式 itemCount 或 remote=true 均表示 data 是服务端当前页，不能再次本地切片 */
    const isServerData = computed(() => Boolean(
      props.request
      || props.remote
      || (typeof props.pagination === 'object' && props.pagination?.itemCount != null),
    ))

    /** 本地完整数据先筛选，request/remote 数据由服务端筛选 */
    const filteredData = computed(() => {
      if (isServerData.value) return tableData.value
      const entries = Object.entries(toolbarFilters.value).filter(([, value]) => value !== '' && value != null)
      if (!entries.length) return tableData.value
      return tableData.value.filter(row => entries.every(([key, expected]) => (
        String(row[key] ?? '').toLowerCase().includes(String(expected).toLowerCase())
      )))
    })

    /** 本地排序在分页前执行，避免只对当前页排序 */
    const sortedData = computed(() => {
      if (isServerData.value) return filteredData.value
      const activeSort = sorting.value[0]
      const toolbar = toolbarSort.value
      const key = toolbar?.key ?? activeSort?.id
      const order = toolbar?.order ?? (activeSort ? (activeSort.desc ? 'descend' : 'ascend') : null)
      if (!key || !order) return filteredData.value
      const comparator = innerColumns.value.find(column => String(column.key) === key)?.sorter
      return [...filteredData.value].sort((left, right) => {
        if (typeof comparator === 'function') return comparator(left, right) * (order === 'descend' ? -1 : 1)
        const leftValue = left[key]
        const rightValue = right[key]
        if (leftValue == null && rightValue == null) return 0
        if (leftValue == null) return 1
        if (rightValue == null) return -1
        const result = typeof leftValue === 'number' && typeof rightValue === 'number'
          ? leftValue - rightValue
          : String(leftValue).localeCompare(String(rightValue), 'zh-CN', { numeric: true })
        return order === 'descend' ? -result : result
      })
    })

    /** 当前页数据；服务端数据直接展示，本地完整数据在此切片 */
    const displayData = computed(() => {
      if (isServerData.value || !paginationEnabled.value) return sortedData.value
      const start = (paginationState.value.current - 1) * paginationState.value.pageSize
      return sortedData.value.slice(start, start + paginationState.value.pageSize)
    })

    const selection = useRowSelection(
      displayData,
      computed(() => props.rowKey),
      computed(() => props.checkedRowKeys),
      props.defaultCheckedRowKeys,
      computed(() => props.preserveSelectedRowKeys),
    )
    watch(selection.checkedRowKeys, (keys, previous) => {
      if (areSelectedKeysEqual(keys, previous ?? [])) return
      emit('update:checkedRowKeys', [...keys])
    }, { deep: true })
    watch(displayData, () => {
      if (!props.preserveSelectedRowKeys) selection.pruneKeys()
    })

    const innerLoading = ref(false)
    const effectiveLoading = computed(() => props.loading || innerLoading.value || requestLoading.value)
    const density = ref<TableDensity>(props.size)
    watch(() => props.size, size => { density.value = size })
    const fullscreen = ref(false)
    const searchRef = ref<HTMLElement | null>(null)
    const searchFormRef = ref<{
      getModel: () => Record<string, unknown>
      setModel: (values: Record<string, unknown>) => void
      submit: () => void
      reset: () => void
    } | null>(null)

    const gridCols = computed(() => {
      const explicit = searchConfig.value.gridCols
      if (typeof explicit === 'number' && explicit > 0) return explicit
      return resolveSearchGridCols(containerWidth.value, windowWidth.value)
    })
    const toolbarConfig = computed<ProTableToolbarConfig>(() => ({
      ...props.toolbarConfig,
      ...props.toolbar,
      columnSettingKey: storageKey.value,
    }))
    const total = computed(() => {
      if (!isServerData.value) return filteredData.value.length
      return paginationState.value.itemCount
        ?? (typeof props.pagination === 'object' ? props.pagination.itemCount : undefined)
        ?? tableData.value.length
    })

    /**
     * 触发请求或本地刷新事件。
     * @param resetPage 是否回到第一页
     */
    async function refresh(resetPage = false): Promise<void> {
      if (props.request) await runRequest(resetPage)
      else emit('loadData', paginationState.value.current)
    }

    /**
     * 查询提交。
     * @param values 查询值
     */
    function handleSearch(values: Record<string, unknown>): void {
      searchValues.value = { ...values }
      emit('submit', { ...values })
      emit('update:searchModel', { ...values })
      void refresh(true)
    }

    /** 重置到初始查询模型 */
    function resetSearch(): void {
      const defaults = createSearchModel(innerColumns.value, searchDefaults.value)
      searchValues.value = defaults
      emit('reset', { ...defaults })
      emit('update:searchModel', { ...defaults })
      void refresh(true)
    }

    /**
     * 更新查询模型。
     * @param values 新模型
     */
    function handleModelUpdate(values: Record<string, unknown>): void {
      searchValues.value = values
      emit('update:searchModel', { ...values })
    }

    /**
     * 翻页。
     * @param page 新页码
     */
    function handlePage(page: number): void {
      paginationState.value.current = page
      emit('update:page', page)
      void refresh()
    }

    /**
     * 修改每页条数并回到第一页。
     * @param pageSize 新条数
     */
    function handlePageSize(pageSize: number): void {
      paginationState.value.pageSize = pageSize
      paginationState.value.current = 1
      emit('update:pageSize', pageSize)
      void refresh()
    }

    /**
     * 表头排序变化。
     * @param next TanStack 排序
     */
    function handleSortingChange(next: SortingState): void {
      sorting.value = next
      emit('update:sorter', toRequestSorter(next))
      if (props.request) void refresh(true)
    }

    /**
     * 工具栏排序变化。
     * @param next 排序状态
     */
    function handleToolbarSort(next: ToolbarSortState | null): void {
      toolbarSort.value = next
      sorting.value = []
      emit('update:sorter', next ? { columnKey: next.key, order: next.order } : null)
      if (props.request) void refresh(true)
    }

    /**
     * 工具栏筛选变化。
     * @param next 筛选值
     */
    function handleToolbarFilter(next: Record<string, unknown>): void {
      toolbarFilters.value = next
      if (props.request) void refresh(true)
      else paginationState.value.current = 1
    }

    /**
     * 持久化列宽。
     * @param widths 新列宽
     */
    function handleWidthsChange(widths: ColumnWidthState): void {
      preferences.setWidths(widths)
    }

    /**
     * 设置查询条件但不自动提交，与 v1 保持一致。
     * @param values 合并值
     */
    function setSearch(values: Record<string, unknown>): void {
      if (!values || typeof values !== 'object') return
      const next = { ...searchValues.value, ...values }
      searchValues.value = next
      emit('update:searchModel', { ...next })
    }

    /**
     * 设置分页并重新请求。
     * @param pagination 分页配置
     */
    function setPagination(pagination: ProTablePagination): void {
      paginationState.value = {
        current: pagination.page ?? pagination.current ?? paginationState.value.current,
        pageSize: pagination.pageSize ?? paginationState.value.pageSize,
        itemCount: pagination.itemCount ?? paginationState.value.itemCount,
      }
      void refresh()
    }

    const instance: ProTableV2Instance = {
      get checkedRowKeys() { return selection.checkedRowKeys.value },
      get selectedRows() { return selection.selectedRows.value },
      get rowSelectionState() { return selection.rowSelectionState.value },
      get size() { return density.value },
      get searchFormRef() { return searchFormRef.value },
      get searchRef() { return searchRef.value },
      reload: () => refresh(),
      setColumns: columns => { innerColumns.value = Array.isArray(columns) ? [...columns] : [] },
      setSearch,
      setForm: setSearch,
      setPagination,
      setTableData: data => {
        const nextRows = Array.isArray(data) ? data as Record<string, unknown>[] : []
        innerData.value = [...nextRows]
        if (props.request) setRequestRows(nextRows)
      },
      setLoading: value => { innerLoading.value = Boolean(value) },
      setSelectedRowKeys: keys => selection.setKeys(Array.isArray(keys) ? keys : []),
      setSelectedRows: rows => selection.setSelectedRows(rows as Record<string, unknown>[]),
      setRowSelection: rowSelection => {
        const keys = rowSelection.checkedRowKeys ?? rowSelection.selectedRowKeys
        if (keys) selection.setKeys(keys)
        else if (rowSelection.selectedRows) selection.setSelectedRows(rowSelection.selectedRows as Record<string, unknown>[])
      },
      setColumnsState: state => {
        if (state) preferences.applyState(state)
        else preferences.resetAll()
      },
      resetSearch,
    }
    expose(instance)

    onMounted(() => { if (props.request) void runRequest() })
    watch(() => props.params, () => { if (props.request) void runRequest(true) }, { deep: true })
    onUnmounted(() => { fullscreen.value = false })

    return () => {
      const errorAlert = requestError.value && tableData.value.length === 0 ? (
        <div role="alert" class="bm:rounded-lg bm:border bm:border-destructive/40 bm:bg-destructive/10 bm:px-4 bm:py-3 bm:text-sm bm:text-destructive">
          数据加载失败，请点击刷新重试。
        </div>
      ) : null
      const table = (
        <TableBody
          data={displayData.value as Record<string, unknown>[]}
          columns={visibleColumns.value}
          rowKey={props.rowKey}
          selectedKeys={selection.checkedRowKeys.value}
          density={density.value}
          bordered={props.bordered || Boolean(attrs.bordered)}
          striped={props.striped}
          loading={effectiveLoading.value}
          emptyText={props.emptyText}
          widths={preferences.widths.value}
          sorting={sorting.value}
          manualSorting={Boolean(props.request)}
          minWidth={props.scrollX ?? 0}
          onUpdate:selectedKeys={keys => selection.setKeys(keys)}
          onUpdate:sorting={handleSortingChange}
          onUpdate:widths={handleWidthsChange}
          v-slots={{ empty: slots.empty }}
        />
      )
      const pagination = paginationEnabled.value && total.value > 0 ? (
        <TablePagination
          page={paginationState.value.current}
          pageSize={paginationState.value.pageSize}
          total={total.value}
          pageSizes={typeof props.pagination === 'object' ? props.pagination.pageSizes : undefined}
          showSizePicker={typeof props.pagination === 'object' ? props.pagination.showSizePicker !== false : true}
          onUpdate:page={handlePage}
          onUpdate:pageSize={handlePageSize}
        />
      ) : null

      if (props.simple !== false) {
        return (
          <div
            ref={rootRef}
            class="bm-v2 bm:w-full bm:text-foreground"
            style={props.height ? { height: `${props.height}px` } : undefined}
          >
            {errorAlert}
            {table}
            {pagination}
          </div>
        )
      }

      return (
        <div
          ref={rootRef}
          class={`bm-v2 bm:flex bm:w-full bm:flex-col bm:gap-3 ${fullscreen.value ? 'bm:fixed bm:inset-0 bm:z-50 bm:overflow-auto bm:bg-background bm:p-4' : ''} ${props.autoFlex ? 'bm:min-h-0 bm:flex-1' : ''}`}
          style={props.height && !fullscreen.value ? { height: `${props.height}px` } : undefined}
        >
          {props.search !== false && (
            <div ref={searchRef}>
              <SearchForm
                ref={searchFormRef}
                columns={innerColumns.value}
                model={searchValues.value}
                config={searchConfig.value}
                gridCols={gridCols.value}
                loading={requestLoading.value}
                onSubmit={handleSearch}
                onReset={resetSearch}
                onUpdate:model={handleModelUpdate}
              />
            </div>
          )}
          {slots.summary?.()}
          {errorAlert}
          <section class="bm:flex bm:min-h-0 bm:flex-col bm:gap-2 bm:rounded-xl bm:border bm:border-border bm:bg-card bm:p-4 bm:text-card-foreground bm:shadow-sm">
            <ProTableToolbar
              title={props.title}
              config={toolbarConfig.value}
              columns={toolbarColumns.value}
              columnState={preferences.settingState.value}
              declaredOrder={preferences.declaredOrder.value}
              density={density.value}
              fullscreen={fullscreen.value}
              loading={effectiveLoading.value}
              hasSelection={selection.checkedRowKeys.value.length > 0}
              sortState={toolbarSort.value}
              filterState={toolbarFilters.value}
              tools={slots.toolbar as (() => VNodeChild) | undefined}
              extra={slots['toolbar-extra'] as (() => VNodeChild) | undefined}
              onRefresh={() => void refresh()}
              onCreate={() => emit('create')}
              onDelete={() => {
                emit('delete', [...selection.checkedRowKeys.value])
                selection.setKeys([])
              }}
              onExport={() => emit('exportData', compactSearchValues(searchValues.value))}
              onPrint={() => { emit('print'); window.print() }}
              onImport={file => emit('import', file)}
              onUpdate:density={value => { density.value = value }}
              onUpdate:fullscreen={value => { fullscreen.value = value }}
              onSort={handleToolbarSort}
              onFilter={handleToolbarFilter}
              onUpdate:columnState={state => {
                if (state) preferences.applyState(state)
                else preferences.resetAll()
              }}
            />
            {slots['selection-action']?.()}
            <div class={props.autoFlex || fullscreen.value ? 'bm:min-h-0 bm:flex-1' : undefined}>
              {table}
            </div>
            {pagination}
          </section>
        </div>
      )
    }
  },
})

/** 保留组件原始 props/emits 推导，同时补充运行时 expose 的实例方法 */
export type ProTableV2ComponentInstance = InstanceType<typeof ProTableV2Impl> & ProTableV2Instance
export const ProTableV2 = ProTableV2Impl as typeof ProTableV2Impl & {
  new (...args: never[]): ProTableV2ComponentInstance
}

export default ProTableV2
