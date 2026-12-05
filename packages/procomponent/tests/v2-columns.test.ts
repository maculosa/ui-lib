import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ProTableColumn } from '../src/v2/pro-table/types'
import {
  clearColumnSetting,
  getColumnKey,
  getDeclaredOrder,
  loadColumnSetting,
  loadColumnWidths,
  resolveColumnOrder,
  resolveColumns,
  saveColumnSetting,
  saveColumnWidths,
} from '../src/v2/pro-table/utils/columns'
import {
  compactSearchValues,
  createSearchModel,
  getSearchColumns,
  resolveSearchGridCols,
} from '../src/v2/pro-table/utils/search'
import { normalizeRequestResult } from '../src/v2/pro-table/composables/useProTableData'
import { resolveRowKey } from '../src/v2/pro-table/composables/useRowSelection'

const columns: ProTableColumn[] = [
  { title: '姓名', key: 'name' },
  { title: '年龄', key: 'age' },
  { title: '部门', key: 'department' },
  { title: '操作', key: 'actions', fixed: 'right' },
]

describe('ProTableV2 column preferences', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('uses stable key fallbacks', () => {
    expect(getColumnKey({ key: 'name' }, 0)).toBe('name')
    expect(getColumnKey({ type: 'selection' }, 0)).toBe('selection')
    expect(getColumnKey({ title: '姓名' }, 0)).toBe('__title_姓名')
    expect(getColumnKey({}, 3)).toBe('__col_3')
  })

  it('follows latest declaration order when saved order equals declaration snapshot', () => {
    const declaredOrder = getDeclaredOrder(columns)
    const state = { order: declaredOrder, hidden: [], declaredOrder }
    expect(resolveColumnOrder(state, true)).toEqual([])
  })

  it('keeps manual order and inserts new columns at declaration positions', () => {
    const state = {
      order: ['department', 'name', 'age', 'actions'],
      hidden: ['age'],
      declaredOrder: ['name', 'age', 'department', 'actions'],
    }
    const nextColumns = [...columns]
    nextColumns.splice(2, 0, { title: '邮箱', key: 'email' })
    const resolved = resolveColumns(nextColumns, state)
    expect(resolved.map(item => item.key)).toEqual(['department', 'name', 'email', 'actions'])
  })

  it('normalizes fixed columns into left, normal and right groups', () => {
    const resolved = resolveColumns(columns, {
      order: [],
      hidden: [],
      fixed: { name: 'left', actions: null },
    })
    expect(resolved.map(item => item.fixed)).toEqual(['left', null, null, null])
  })

  it('migrates legacy storage state to latest declaration order', () => {
    expect(resolveColumnOrder({ order: ['age', 'name'], hidden: [] }, true)).toEqual([])
    expect(resolveColumnOrder({ order: ['age', 'name'], hidden: [] }, false)).toEqual(['age', 'name'])
  })

  it('round-trips column settings and widths by storage key', () => {
    saveColumnSetting('first', { order: ['name'], hidden: ['age'] })
    saveColumnWidths('first', { name: 180, age: 120 })
    saveColumnWidths('second', { name: 240 })

    expect(loadColumnSetting('first')?.hidden).toEqual(['age'])
    expect(loadColumnWidths('first')).toEqual({ name: 180, age: 120 })
    expect(loadColumnWidths('second')).toEqual({ name: 240 })

    clearColumnSetting('first')
    expect(loadColumnSetting('first')).toBeNull()
    expect(loadColumnWidths('first').name).toBe(180)
  })

  it('ignores malformed storage and invalid widths', () => {
    window.localStorage.setItem('pro-table:column-setting:broken', '{bad json')
    window.localStorage.setItem('pro-table:column-width:broken', JSON.stringify({ name: 100, age: -1 }))
    expect(loadColumnSetting('broken')).toBeNull()
    expect(loadColumnWidths('broken')).toEqual({ name: 100 })
  })
})

describe('ProTableV2 search helpers', () => {
  it('sorts fields by order without moving unordered fields unexpectedly', () => {
    const searchColumns = [
      { key: 'name', title: '姓名' },
      { key: 'age', title: '年龄', order: 10 },
      { key: 'department', title: '部门', order: 20 },
      { key: 'id', title: 'ID', hideInSearch: true },
      { type: 'selection' },
    ]
    expect(getSearchColumns(searchColumns).map(column => column.key)).toEqual(['department', 'age', 'name'])
    expect(getSearchColumns(searchColumns, 'asc').map(column => column.key)).toEqual(['age', 'department', 'name'])
    expect(getSearchColumns(searchColumns, 'desc').map(column => column.key)).toEqual(['department', 'age', 'name'])
  })

  it('creates typed defaults and merges initial model', () => {
    const model = createSearchModel([
      { key: 'name', valueType: 'text' },
      { key: 'status', valueType: 'select' },
      { key: 'enabled', valueType: 'switch' },
      { key: 'ids', valueType: 'checkboxGroup' },
    ], { name: 'Banmao' })
    expect(model).toEqual({ name: 'Banmao', status: null, enabled: false, ids: [] })
  })

  it('computes grid columns from container width and compacts empty values', () => {
    expect(resolveSearchGridCols(360)).toBe(1)
    expect(resolveSearchGridCols(720)).toBe(2)
    expect(resolveSearchGridCols(1100)).toBe(3)
    expect(resolveSearchGridCols(1700)).toBe(4)
    expect(resolveSearchGridCols(2300)).toBe(5)
    expect(resolveSearchGridCols(3500)).toBe(6)
    expect(compactSearchValues({ name: '', status: 0, ids: [], page: 1 })).toEqual({ status: 0, page: 1 })
  })
})

describe('ProTableV2 data helpers', () => {
  it('normalizes both response shapes', () => {
    expect(normalizeRequestResult({ list: [{ id: 1 }], total: 1 })).toEqual({
      rows: [{ id: 1 }],
      total: 1,
    })
    expect(normalizeRequestResult({ data: [{ id: 2 }], itemCount: 2 })).toEqual({
      rows: [{ id: 2 }],
      total: 2,
    })
  })

  it('resolves row keys from function, string and fallback', () => {
    expect(resolveRowKey({ id: 7 }, 0, 'id')).toBe(7)
    expect(resolveRowKey({ id: 7 }, 0, row => `row-${row.id}`)).toBe('row-7')
    expect(resolveRowKey({}, 3)).toBe(3)
  })
})
