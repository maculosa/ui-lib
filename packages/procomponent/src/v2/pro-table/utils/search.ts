import type { ProTableColumn } from '../types'

/**
 * 判断列是否进入查询区。
 * @param column 列配置
 * @returns 非隐藏且有字段 key 的列返回 true
 */
export function isSearchableColumn(column: ProTableColumn): boolean {
  const key = String(column.key ?? '').toLowerCase()
  return Boolean(column.key)
    && !column.hideInSearch
    && column.type !== 'selection'
    && column.type !== 'index'
    && key !== 'action'
    && key !== 'actions'
}

/**
 * 按 order 排列查询字段；未配置 order 的字段保持声明顺序。
 * @param columns 原始列
 * @param direction 排序方向，desc 时 order 大的在前
 * @returns 查询字段数组
 */
export function getSearchColumns(
  columns: ProTableColumn[],
  direction: 'asc' | 'desc' = 'desc',
): ProTableColumn[] {
  return columns
    .map((column, index) => ({ column, index }))
    .filter(({ column }) => isSearchableColumn(column))
    .sort((left, right) => {
      // 与 v1 的 lodash orderBy 一致：未配置 order 的字段在升、降序中都排在最后
      const missingOrder = direction === 'asc' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY
      const leftOrder = typeof left.column.order === 'number' ? left.column.order : missingOrder
      const rightOrder = typeof right.column.order === 'number' ? right.column.order : missingOrder
      if (leftOrder !== rightOrder) {
        return direction === 'asc' ? leftOrder - rightOrder : rightOrder - leftOrder
      }
      return left.index - right.index
    })
    .map(({ column }) => column)
}

/**
 * 获取字段在查询模型中的初始值。
 * @param column 列配置
 * @returns 与控件匹配的空值或默认值
 */
export function getSearchDefaultValue(column: ProTableColumn): unknown {
  if (column.defaultValue !== undefined) return column.defaultValue
  switch (column.valueType) {
    case 'checkbox':
    case 'checkboxGroup':
      return []
    case 'switch':
      return false
    case 'select':
    case 'cascader':
    case 'treeSelect':
    case 'date':
    case 'datetime':
    case 'dateRange':
    case 'daterange':
    case 'datetimerange':
    case 'month':
    case 'monthrange':
    case 'time':
      return null
    default:
      return ''
  }
}

/**
 * 根据列声明生成查询默认模型。
 * @param columns 原始列
 * @param initialModel 外部初始值，优先级高于字段空值
 * @returns 完整查询模型
 */
export function createSearchModel(
  columns: ProTableColumn[],
  initialModel: Record<string, unknown> = {},
): Record<string, unknown> {
  const model: Record<string, unknown> = {}
  columns.forEach(column => {
    if (column.key !== undefined) model[String(column.key)] = getSearchDefaultValue(column)
  })
  return { ...model, ...initialModel }
}

/**
 * 按容器实际宽度计算查询网格列数。
 * @param width 容器宽度；0 表示尚未测量
 * @param fallbackWidth 首次测量前的回退宽度
 * @returns 1 至 6 列
 */
export function resolveSearchGridCols(width: number, fallbackWidth = 0): number {
  const actualWidth = width || fallbackWidth
  if (actualWidth >= 3400) return 6
  if (actualWidth >= 2200) return 5
  if (actualWidth >= 1680) return 4
  if (actualWidth >= 1080) return 3
  if (actualWidth >= 700) return 2
  return 1
}

/**
 * 清理查询参数中的空字符串、null、undefined 和空数组。
 * @param values 查询模型
 * @returns 可传给 request 的精简对象
 */
export function compactSearchValues(values: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => {
    if (value === '' || value === null || value === undefined) return false
    return !Array.isArray(value) || value.length > 0
  }))
}
