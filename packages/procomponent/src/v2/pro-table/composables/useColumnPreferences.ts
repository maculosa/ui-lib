import { computed, ref, watch, type ComputedRef } from 'vue'
import type { ColumnSettingState, ProTableColumn } from '../types'
import {
  clearColumnSetting,
  clearColumnWidths,
  getDeclaredOrder,
  loadColumnSetting,
  loadColumnWidths,
  saveColumnSetting,
  saveColumnWidths,
} from '../utils/columns'

/**
 * 管理列设置、声明顺序迁移和列宽持久化。
 * @param columns 当前列声明
 * @param storageKey 唯一存储 key；为空时仅保留内存状态
 * @returns 列状态、列宽及操作方法
 */
export function useColumnPreferences(
  columns: ComputedRef<ProTableColumn<any>[]>,
  storageKey: ComputedRef<string>,
) {
  const settingState = ref<ColumnSettingState | null>(null)
  const widths = ref<Record<string, number>>({})
  const declaredOrder = computed(() => getDeclaredOrder(columns.value))

  /** 从 localStorage 重新读取当前 key 的偏好 */
  function restore(): void {
    const key = storageKey.value
    settingState.value = key ? loadColumnSetting(key) : null
    widths.value = key ? loadColumnWidths(key) : {}
  }

  restore()

  watch(storageKey, () => restore())

  /**
   * 保存完整列状态，并刷新声明顺序快照。
   * @param state 新状态；null 表示重置
   */
  function applyState(state: ColumnSettingState | null): void {
    if (!state) {
      settingState.value = null
      if (storageKey.value) clearColumnSetting(storageKey.value)
      return
    }
    // 外部 setColumnsState 可能没有声明快照；补齐后当前 order 才不会被当成旧缓存忽略
    const normalized = {
      ...state,
      declaredOrder: state.declaredOrder ?? declaredOrder.value,
    }
    settingState.value = normalized
    if (storageKey.value) saveColumnSetting(storageKey.value, normalized)
  }

  /**
   * 更新列宽并持久化。
   * @param next 完整列宽映射
   */
  function setWidths(next: Record<string, number>): void {
    widths.value = next
    if (storageKey.value) saveColumnWidths(storageKey.value, next)
  }

  /**
   * 重置列设置和列宽。
   */
  function resetAll(): void {
    settingState.value = null
    widths.value = {}
    if (storageKey.value) {
      clearColumnSetting(storageKey.value)
      clearColumnWidths(storageKey.value)
    }
  }

  return {
    settingState,
    widths,
    declaredOrder,
    applyState,
    setWidths,
    resetAll,
    restore,
  }
}
