import type { VNodeChild } from 'vue'

/** 查询与展示字段类型，保留 v1 常用命名 */
export type ProTableValueType =
  | 'text'
  | 'textarea'
  | 'digit'
  | 'number'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'checkboxGroup'
  | 'switch'
  | 'date'
  | 'datetime'
  | 'dateRange'
  | 'daterange'
  | 'datetimerange'
  | 'month'
  | 'monthrange'
  | 'time'
  | 'cascader'
  | 'treeSelect'
  | 'autoComplete'
  | 'custom'

/** 分页配置，兼容 Naive UI 的 page/itemCount 命名 */
export interface ProTablePagination {
  /** 当前页，从 1 开始 */
  page?: number
  /** 当前页，page 的别名 */
  current?: number
  /** 每页条数 */
  pageSize?: number
  /** 数据总条数 */
  itemCount?: number
  /** 是否显示每页条数选择器 */
  showSizePicker?: boolean
  /** 可选每页条数 */
  pageSizes?: number[]
  [key: string]: unknown
}

/** 查询区配置 */
export interface ProTableSearchConfig {
  /** 字段排序方式 */
  sort?: 'asc' | 'desc'
  /** 显式列数，优先级高于容器自适应 */
  gridCols?: number
  /** 默认是否折叠 */
  gridCollapsed?: boolean
  /** 折叠时保留的行数 */
  gridCollapsedRows?: number
  /** 默认查询值 */
  defaultValue?: Record<string, unknown>
  /** 标签文本 */
  labelWidth?: string | 'auto'
  /** 标签位置 */
  labelPlacement?: 'left' | 'top'
  /** 控件尺寸 */
  size?: 'small' | 'medium' | 'large'
  /** 是否显示高级/折叠按钮 */
  showAdvancedButton?: boolean
  /** 是否显示重置按钮 */
  showResetButton?: boolean
  /** 查询按钮文本 */
  searchText?: string
  /** 提交按钮文本，searchText 的兼容别名 */
  submitText?: string
  /** 重置按钮文本 */
  resetText?: string
  [key: string]: unknown
}

/** 工具栏配置 */
export interface ProTableToolbarConfig {
  /** 是否显示创建按钮 */
  create?: boolean
  /** 创建按钮文本 */
  createLabel?: string
  /** 是否显示删除按钮 */
  delete?: boolean
  /** 删除按钮文本 */
  deleteLabel?: string
  /** 是否显示导出按钮 */
  export?: boolean
  /** 导出按钮文本 */
  exportLabel?: string
  /** 是否显示打印按钮 */
  print?: boolean
  /** 是否显示导入按钮 */
  import?: boolean
  /** 导入按钮接受的文件类型 */
  importAccept?: string
  /** 是否显示刷新按钮 */
  reload?: boolean
  /** 是否显示密度切换 */
  density?: boolean
  /** 是否显示列设置 */
  columnSetting?: boolean
  /** 是否显示全屏按钮 */
  fullscreen?: boolean
  /** 是否显示排序入口 */
  sort?: boolean
  /** 是否显示筛选入口 */
  filter?: boolean
  /** 列设置存储 key */
  columnSettingKey?: string
  [key: string]: unknown
}

/** 排序信息 */
export interface ProTableSorter {
  /** 排序字段 */
  columnKey?: string | number
  /** 排序方向 */
  order?: 'ascend' | 'descend' | false
}

/** request 模式的查询参数 */
export interface ProTableRequestParams {
  /** 当前页，从 1 开始 */
  current: number
  /** 每页条数 */
  pageSize: number
  [key: string]: unknown
}

/** request 响应，兼容 data/list 两种列表字段 */
export interface ProTableRequestResult<T = any> {
  /** 当前页数据 */
  data?: T[]
  /** list 是 data 的兼容别名 */
  list?: T[]
  /** 总条数 */
  total?: number
  /** itemCount 是 total 的兼容别名 */
  itemCount?: number
}

/** 远程数据请求函数 */
export type ProTableRequest<T = any> = (
  params: ProTableRequestParams,
  sorter: ProTableSorter | null,
  filters: Record<string, unknown>,
) => Promise<ProTableRequestResult<T>>

/** 选项值 */
export interface ProTableOption {
  /** 选项标签 */
  label: string
  /** 选项值 */
  value: string | number | boolean
  /** 是否禁用 */
  disabled?: boolean
  /** 子选项，用于级联 */
  children?: ProTableOption[]
  [key: string]: unknown
}

/** 允许列工具在不同行数据泛型之间复用排序比较函数 */
export type ProTableSorterCompare<T> = {
  bivarianceHack(a: T, b: T): number
}['bivarianceHack']

/** ProTable 列声明，保留 v1 的 render(row) 调用方式 */
export interface ProTableColumn<T = any> {
  /** 字段 key；索引/选择列可省略 */
  key?: string | number
  /** 表头标题 */
  title?: string | (() => VNodeChild)
  /** Naive UI 特殊列类型 */
  type?: 'index' | 'selection' | 'expand' | string
  /** 字段类型 */
  valueType?: ProTableValueType | string
  /** 列宽 */
  width?: number
  /** 最小列宽 */
  minWidth?: number
  /** 最大列宽 */
  maxWidth?: number
  /** 固定位置，兼容 boolean */
  fixed?: 'left' | 'right' | boolean
  /** 对齐方式 */
  align?: 'left' | 'center' | 'right'
  /** 是否在表格中隐藏 */
  hideInTable?: boolean
  /** 是否在查询区隐藏 */
  hideInSearch?: boolean
  /** 查询字段排序权重 */
  order?: number
  /** 查询字段提示 */
  tooltip?: string
  /** 选项 */
  options?: ProTableOption[]
  /** 远程选项请求 */
  request?: () => Promise<ProTableOption[]>
  /** 远程选项是否只请求一次 */
  requestOnce?: boolean
  /** 占位文本 */
  placeholder?: string
  /** 是否禁用查询控件 */
  disabled?: boolean
  /** 查询控件属性 */
  formItemProps?: Record<string, unknown>
  /** 查询控件默认值 */
  defaultValue?: unknown
  /** 是否允许排序 */
  sorter?: boolean | ProTableSorterCompare<T>
  /** 是否允许筛选 */
  filter?: boolean
  /** 是否允许调整列宽，默认 true */
  resizable?: boolean
  /** 自定义单元格，签名与 v1 一致 */
  render?: (row: T, index: number) => VNodeChild
  /** 自定义单元格的另一种签名 */
  renderCell?: (value: unknown, row: T, index: number) => VNodeChild
  /** 自定义查询控件 */
  formRender?: (
    key: string,
    model: Record<string, unknown>,
    props?: Record<string, unknown>,
  ) => VNodeChild
  /** 自定义查询控件，searchRender 为语义化别名 */
  searchRender?: (context: {
    column: ProTableColumn<T>
    value: unknown
    model: Record<string, unknown>
    setValue: (value: unknown) => void
  }) => VNodeChild
  /** 其余 v1/Naive UI 列属性由具体渲染层按需读取 */
  [key: string]: unknown
}

/** 行 key 生成函数 */
export type ProTableRowKey<T = any> =
  | string
  | ((row: T, index: number) => string | number)

/** ProTable v2 属性 */
export interface ProTableV2Props<T = any> {
  /** 列配置 */
  columns: ProTableColumn<T>[]
  /** 静态数据；remote=true 或提供 itemCount 时视为服务端当前页数据 */
  data?: T[]
  /** 是否为服务端分页/筛选模式；无 request 时不会对 data 二次切片 */
  remote?: boolean
  /** 远程请求 */
  request?: ProTableRequest<T>
  /** 额外查询参数，变化后回到第一页并重新请求 */
  params?: Record<string, unknown>
  /** 查询模型 */
  searchModel?: Record<string, unknown>
  /** 搜索配置；false 隐藏查询区 */
  search?: boolean | ProTableSearchConfig
  /** 表格标题 */
  title?: string
  /** 工具栏配置 */
  toolbar?: ProTableToolbarConfig
  /** 旧版工具栏配置 */
  toolbarConfig?: ProTableToolbarConfig
  /** 列设置存储 key */
  columnStorageKey?: string
  /** 行 key */
  rowKey?: ProTableRowKey<T>
  /** 分页配置；false 关闭分页 */
  pagination?: false | ProTablePagination
  /** 外部 loading */
  loading?: boolean
  /** 表格尺寸 */
  size?: 'small' | 'medium' | 'large'
  /** 是否显示边框 */
  bordered?: boolean
  /** 是否显示斑马纹 */
  striped?: boolean
  /** 是否显示查询卡片与工具栏；simple=true 时仅渲染表格 */
  simple?: boolean
  /** 表格高度 */
  height?: number
  /** 横向滚动宽度 */
  scrollX?: number
  /** 自动填满 flex 父容器 */
  autoFlex?: boolean
  /** 空数据文本 */
  emptyText?: string
  /** 是否保留跨页选中 key，默认 false */
  preserveSelectedRowKeys?: boolean
  /** 受控选中 key */
  checkedRowKeys?: (string | number)[]
  /** 默认选中 key */
  defaultCheckedRowKeys?: (string | number)[]
  /** 原生透传的其他表格属性 */
  [key: string]: unknown
}

/** 列设置状态 */
export interface ColumnSettingState {
  /** 当前列顺序 */
  order: string[]
  /** 隐藏列 */
  hidden: string[]
  /** 保存时的声明顺序快照 */
  declaredOrder?: string[]
  /** 固定位置；null 表示取消声明中的固定 */
  fixed?: Record<string, 'left' | 'right' | null>
}

/** ProTable 暴露给父组件的实例 API */
export interface ProTableV2Instance {
  /** 当前选中 key */
  checkedRowKeys: (string | number)[]
  /** 当前数据中可解析的选中行 */
  selectedRows: object[]
  /** 选中快照 */
  rowSelectionState: {
    checkedRowKeys: (string | number)[]
    selectedRows: object[]
  }
  /** 当前密度 */
  size: 'small' | 'medium' | 'large'
  /** 查询表单引用 */
  searchFormRef: {
    getModel: () => Record<string, unknown>
    setModel: (values: Record<string, unknown>) => void
    submit: () => void
    reset: () => void
  } | null
  /** 查询区根节点 */
  searchRef: HTMLElement | null
  /** 重新加载 */
  reload: () => void | Promise<void>
  /** 覆盖列配置 */
  setColumns: (columns: ProTableColumn[]) => void
  /** 合并查询条件 */
  setSearch: (values: Record<string, unknown>) => void
  /** setSearch 的别名 */
  setForm: (values: Record<string, unknown>) => void
  /** 设置分页并重新请求 */
  setPagination: (pagination: ProTablePagination) => void
  /** 设置静态/当前页数据 */
  setTableData: <T = any>(data: T[]) => void
  /** 设置内部 loading */
  setLoading: (loading: boolean) => void
  /** 设置选中 key */
  setSelectedRowKeys: (keys: (string | number)[]) => void
  /** 按行数据设置选中 key */
  setSelectedRows: (rows: Record<string, unknown>[]) => void
  /** 兼容对象形式的选中状态 */
  setRowSelection: (selection: {
    checkedRowKeys?: (string | number)[]
    selectedRowKeys?: (string | number)[]
    selectedRows?: object[]
  }) => void
  /** 应用列状态，null 表示重置 */
  setColumnsState: (state: ColumnSettingState | null) => void
  /** 清空查询条件并恢复默认值 */
  resetSearch: () => void
}
