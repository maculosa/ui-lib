import type { ColumnSettingState, ProTableColumn } from '../types'

/** 旧版列设置前缀必须保持不变，才能复用已保存的列偏好 */
export const COLUMN_SETTING_PREFIX = 'pro-table:column-setting:'
/** 列宽使用独立 key，避免改变旧列设置的数据结构 */
export const COLUMN_WIDTH_PREFIX = 'pro-table:column-width:'

/**
 * 获取稳定的列 key。
 * @param column 列声明
 * @param index 当前下标
 * @returns 优先使用 key/type/标题，最后回退到下标，避免新增列后偏好错位
 */
export function getColumnKey(column: ProTableColumn, index: number): string {
  const explicit = column.key ?? column.type
  if (explicit !== undefined && explicit !== null && explicit !== '') return String(explicit)
  if (typeof column.title === 'string' && column.title) return `__title_${column.title}`
  return `__col_${index}`
}

/**
 * 按保存顺序排列已知列，并把新增列保留在声明位置。
 * @param columns 带唯一 key 的列
 * @param savedOrder 保存的列 key 顺序
 * @returns 排序后的新数组，不修改入参
 */
export function orderColumns<T extends { key: string }>(columns: T[], savedOrder: string[]): T[] {
  if (savedOrder.length === 0) return [...columns]
  const orderMap = new Map(savedOrder.map((key, index) => [key, index]))
  const known = columns
    .filter(column => orderMap.has(column.key))
    .sort((a, b) => orderMap.get(a.key)! - orderMap.get(b.key)!)
  let cursor = 0
  return columns.map(column => (orderMap.has(column.key) ? known[cursor++] : column))
}

/**
 * 判断两个顺序数组是否完全一致。
 * @param left 左侧数组
 * @param right 右侧数组
 * @returns 长度及每一项均一致时返回 true
 */
function isSameOrder(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((key, index) => key === right[index])
}

/**
 * 解析实际生效的列顺序。
 * @param state 列设置状态
 * @param migrateLegacy 是否把缺少 declaredOrder 的旧缓存视为“未手动排序”
 * @returns 生效顺序；空数组表示跟随最新声明顺序
 */
export function resolveColumnOrder(
  state?: ColumnSettingState | null,
  migrateLegacy = false,
): string[] {
  if (!state || !Array.isArray(state.order)) return []
  const { order, declaredOrder } = state
  if (Array.isArray(declaredOrder)) {
    return isSameOrder(order, declaredOrder) ? [] : order
  }
  return migrateLegacy ? [] : order
}

/**
 * 归一化固定列配置。
 * @param value 原始 fixed 值
 * @returns left/right/null
 */
export function normalizeFixed(value: unknown): 'left' | 'right' | null {
  if (value === 'left' || value === true) return 'left'
  if (value === 'right') return 'right'
  return null
}

/** 带内部 key 和固定信息的列 */
export interface ResolvedColumn<T extends Record<string, unknown> = Record<string, unknown>> {
  /** 原始列声明的浅拷贝 */
  column: ProTableColumn<T>
  /** 稳定列 key */
  key: string
  /** 固定位置 */
  fixed: 'left' | 'right' | null
  /** 在原始声明中的下标 */
  index: number
}

/**
 * 将列声明解析为带 key/fixed 的内部结构，并按左固定、普通、右固定分组。
 * @param columns 原始列声明
 * @param state 列设置
 * @param migrateLegacy 是否迁移无 declaredOrder 的旧缓存
 * @returns 解析后的列；隐藏列和 hideInTable 列会被排除
 */
export function resolveColumns<T extends Record<string, unknown>>(
  columns: ProTableColumn<any>[],
  state?: ColumnSettingState | null,
  migrateLegacy = true,
): ResolvedColumn<T>[] {
  const hidden = new Set(Array.isArray(state?.hidden) ? state.hidden : [])
  const entries = columns.map((column, index) => {
    const key = getColumnKey(column, index)
    const fixed = state?.fixed && key in state.fixed
      ? state.fixed[key]
      : normalizeFixed(column.fixed)
    return {
      column: { ...column },
      key,
      fixed,
      index,
    }
  })
  const ordered = orderColumns(entries, resolveColumnOrder(state, migrateLegacy))
  const visible = ordered.filter(entry => !hidden.has(entry.key) && !entry.column.hideInTable)
  return [
    ...visible.filter(entry => entry.fixed === 'left'),
    ...visible.filter(entry => entry.fixed === null),
    ...visible.filter(entry => entry.fixed === 'right'),
  ]
}

/**
 * 判断列是否为选择列。
 * @param column 列声明
 * @returns type=selection 时返回 true
 */
export function isSelectionColumn(column: ProTableColumn): boolean {
  return column.type === 'selection'
}

/**
 * 判断列是否为索引列。
 * @param column 列声明
 * @returns type=index 时返回 true
 */
export function isIndexColumn(column: ProTableColumn): boolean {
  return column.type === 'index'
}

/**
 * 判断是否为操作列。
 * @param column 列声明
 * @returns key 为 action/actions 时返回 true
 */
export function isActionColumn(column: ProTableColumn): boolean {
  const key = String(column.key ?? '').toLowerCase()
  return key === 'action' || key === 'actions'
}

/**
 * 生成列声明顺序快照。
 * @param columns 原始列
 * @returns 所有列的稳定 key
 */
export function getDeclaredOrder(columns: ProTableColumn<any>[]): string[] {
  return columns.map(getColumnKey)
}

/**
 * 从 localStorage 读取 JSON，异常时返回 null。
 * @param storageKey 完整存储 key
 * @returns 解析后的未知数据或 null
 */
function readJson(storageKey: string): unknown {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(storageKey)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/**
 * 安全写入 JSON。
 * @param storageKey 完整存储 key
 * @param value 待保存值
 */
function writeJson(storageKey: string, value: unknown): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(value))
  } catch {
    // 隐私模式或存储已满时，偏好持久化失败不应影响表格使用
  }
}

/**
 * 加载并校验列设置。
 * @param storageKey 业务存储 key
 * @returns 合法状态或 null
 */
export function loadColumnSetting(storageKey: string): ColumnSettingState | null {
  if (!storageKey) return null
  const parsed = readJson(COLUMN_SETTING_PREFIX + storageKey) as Partial<ColumnSettingState> | null
  if (!parsed || !Array.isArray(parsed.order) || !Array.isArray(parsed.hidden)) return null
  return {
    order: parsed.order.filter((key): key is string => typeof key === 'string'),
    hidden: parsed.hidden.filter((key): key is string => typeof key === 'string'),
    declaredOrder: Array.isArray(parsed.declaredOrder)
      ? parsed.declaredOrder.filter((key): key is string => typeof key === 'string')
      : undefined,
    fixed: parsed.fixed && typeof parsed.fixed === 'object'
      ? parsed.fixed as ColumnSettingState['fixed']
      : undefined,
  }
}

/**
 * 保存列设置。
 * @param storageKey 业务存储 key
 * @param state 列状态
 */
export function saveColumnSetting(storageKey: string, state: ColumnSettingState): void {
  if (storageKey) writeJson(COLUMN_SETTING_PREFIX + storageKey, state)
}

/**
 * 清除列设置。
 * @param storageKey 业务存储 key
 */
export function clearColumnSetting(storageKey: string): void {
  if (!storageKey || typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(COLUMN_SETTING_PREFIX + storageKey)
  } catch {
    // 忽略不可用的 localStorage
  }
}

/** 列宽映射，key 为稳定列 key */
export type ColumnWidthState = Record<string, number>

/**
 * 加载列宽。
 * @param storageKey 业务存储 key
 * @returns 合法的正整数列宽映射
 */
export function loadColumnWidths(storageKey: string): ColumnWidthState {
  if (!storageKey) return {}
  const parsed = readJson(COLUMN_WIDTH_PREFIX + storageKey)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
  return Object.fromEntries(
    Object.entries(parsed as Record<string, unknown>)
      .filter((entry): entry is [string, number] => (
        typeof entry[1] === 'number' && Number.isFinite(entry[1]) && entry[1] > 0
      )),
  )
}

/**
 * 保存列宽。
 * @param storageKey 业务存储 key
 * @param widths 列宽映射
 */
export function saveColumnWidths(storageKey: string, widths: ColumnWidthState): void {
  if (storageKey) writeJson(COLUMN_WIDTH_PREFIX + storageKey, widths)
}

/**
 * 清除列宽。
 * @param storageKey 业务存储 key
 */
export function clearColumnWidths(storageKey: string): void {
  if (!storageKey || typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(COLUMN_WIDTH_PREFIX + storageKey)
  } catch {
    // 忽略不可用的 localStorage
  }
}
