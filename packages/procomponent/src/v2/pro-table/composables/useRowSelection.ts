import { computed, ref, watch, type ComputedRef } from 'vue'
import type { ProTableRowKey } from '../types'

/**
 * 判断两个 key 集合是否一致，顺序变化不视为选择变化。
 * @param left 左侧 key
 * @param right 右侧 key
 * @returns 成员完全相同则返回 true
 */
export function areSelectedKeysEqual(
  left: (string | number)[],
  right: (string | number)[],
): boolean {
  if (left.length !== right.length) return false
  const rightSet = new Set(right)
  return left.every(key => rightSet.has(key))
}

/**
 * 生成行 key。
 * @param row 行数据
 * @param index 行下标
 * @param rowKey 行 key 配置
 * @returns 稳定的字符串/数字 key
 */
export function resolveRowKey<T>(
  row: T,
  index: number,
  rowKey?: ProTableRowKey<T>,
): string | number {
  const record = row as Record<string, unknown>
  if (typeof rowKey === 'function') return rowKey(row, index)
  if (typeof rowKey === 'string' && record[rowKey] !== undefined) {
    return record[rowKey] as string | number
  }
  if (rowKey === undefined) {
    if (record.key !== undefined) return record.key as string | number
    if (record.id !== undefined) return record.id as string | number
  }
  return index
}

/**
 * 管理选中 key 与当前页 selectedRows。
 * @param rows 当前页数据
 * @param rowKey 行 key 配置
 * @param controlledKeys 受控 key
 * @param defaultKeys 默认 key
 * @param preserveAcrossPages 是否保留无法在当前页解析的 key
 * @returns 选择状态和操作方法
 */
export function useRowSelection<T>(
  rows: ComputedRef<T[]>,
  rowKey: ComputedRef<ProTableRowKey<T> | undefined>,
  controlledKeys: ComputedRef<(string | number)[] | undefined>,
  defaultKeys: (string | number)[],
  preserveAcrossPages: ComputedRef<boolean>,
) {
  const checkedRowKeys = ref<(string | number)[]>([...defaultKeys])

  watch(
    controlledKeys,
    keys => {
      if (!Array.isArray(keys) || areSelectedKeysEqual(keys, checkedRowKeys.value)) return
      checkedRowKeys.value = [...keys]
    },
    { immediate: true },
  )

  const keySet = computed(() => new Set(checkedRowKeys.value))
  const selectedRows = computed(() => rows.value.filter((row, index) => (
    keySet.value.has(resolveRowKey(row, index, rowKey.value))
  )))
  const rowSelectionState = computed(() => ({
    checkedRowKeys: checkedRowKeys.value,
    selectedRows: selectedRows.value,
  }))

  /** 当前数据页可解析的 key 集合 */
  const availableKeys = computed(() => new Set(
    rows.value.map((row, index) => resolveRowKey(row, index, rowKey.value)),
  ))

  /** 清理当前页已不存在的选中 key；跨页保留模式不处理 */
  function pruneKeys(): void {
    if (preserveAcrossPages.value) return
    const next = checkedRowKeys.value.filter(key => availableKeys.value.has(key))
    if (!areSelectedKeysEqual(next, checkedRowKeys.value)) checkedRowKeys.value = next
  }

  /**
   * 更新选中 key；非跨页保留模式下丢弃当前数据中不存在的 key。
   * @param keys 新 key 集合
   */
  function setKeys(keys: (string | number)[]): void {
    const next = Array.isArray(keys) ? [...new Set(keys)] : []
    if (preserveAcrossPages.value) {
      checkedRowKeys.value = next
      return
    }
    checkedRowKeys.value = next.filter(key => availableKeys.value.has(key))
  }

  /**
   * 设置选中行，并反查其 rowKey。
   * @param selected 行数据
   */
  function setSelectedRows(selected: T[]): void {
    checkedRowKeys.value = selected.map((row, index) => resolveRowKey(row, index, rowKey.value))
  }

  return {
    checkedRowKeys,
    selectedRows,
    rowSelectionState,
    setKeys,
    pruneKeys,
    setSelectedRows,
  }
}
