import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import ProTableV2 from '../src/v2/pro-table'
import type { ProTableV2ComponentInstance } from '../src/v2/pro-table'
import type { ProTableV2Instance } from '../src/v2/pro-table/types'

/** 编译期保证 expose 扩展没有把 props 放宽为任意键 */
function assertPublicPropsRemainStrict() {
  // @ts-expect-error columns 必须是数组，不能因组件实例断言而接受字符串
  return h(ProTableV2, { columns: 'invalid' })
}
void assertPublicPropsRemainStrict

let resizeObserverInstances: ResizeObserverMock[] = []

class ResizeObserverMock {
  callback: ResizeObserverCallback
  disconnected = false

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback
    resizeObserverInstances.push(this)
  }

  observe(): void {}
  unobserve(): void {}
  disconnect(): void {
    this.disconnected = true
  }

  /** 模拟容器内容宽度变化 */
  emitWidth(width: number): void {
    this.callback([{ contentRect: { width } } as ResizeObserverEntry], this as unknown as ResizeObserver)
  }
}

beforeEach(() => {
  resizeObserverInstances = []
  vi.stubGlobal('ResizeObserver', ResizeObserverMock)
  window.localStorage.clear()
})

const columns = [
  { type: 'selection', key: 'selection', width: 48 },
  { key: 'name', title: '姓名', sorter: true },
  { key: 'status', title: '状态', valueType: 'select', options: [{ label: '启用', value: 1 }] },
  { key: 'actions', title: '操作', fixed: 'right', render: (row: { name: string }) => h('button', `编辑-${row.name}`) },
]

const rows = [
  { id: 1, name: '张三', status: 1 },
  { id: 2, name: '李四', status: 0 },
]

describe('ProTableV2', () => {
  it('renders static rows, custom actions and empty state', () => {
    const wrapper = mount(ProTableV2, {
      props: { columns, data: rows, rowKey: 'id' },
    })
    expect(wrapper.text()).toContain('张三')
    expect(wrapper.text()).toContain('编辑-张三')
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
  })

  it('requests with v1-compatible params and refreshes after search and pagination', async () => {
    const request = vi.fn().mockResolvedValue({ data: rows, total: 32 })
    const wrapper = mount(ProTableV2, {
      props: {
        columns,
        rowKey: 'id',
        request,
        search: { defaultValue: { status: 1 } },
        pagination: { pageSize: 10 },
      },
    })
    await flushPromises()
    expect(request).toHaveBeenCalledTimes(1)
    expect(request.mock.calls[0][0]).toMatchObject({ current: 1, pageSize: 10, status: 1 })

    const vm = wrapper.vm as unknown as ProTableV2Instance
    vm.setSearch({ name: '张' })
    await vm.reload()
    expect(request.mock.calls.at(-1)?.[0]).toMatchObject({ name: '张', status: 1, current: 1 })

    const nextPage = wrapper.findAll('button[aria-label="第 2 页"]')[0]
    await nextPage.trigger('click')
    await flushPromises()
    expect(request.mock.calls.at(-1)?.[0]).toMatchObject({ current: 2, pageSize: 10 })

    await wrapper.setProps({ params: { department: '研发部' } })
    await flushPromises()
    expect(request).toHaveBeenCalledTimes(4)
    expect(request.mock.calls.at(-1)?.[0]).toMatchObject({ current: 1, department: '研发部' })
    expect(wrapper.text()).toContain('共 32 条')

    await wrapper.setProps({ params: { department: '市场部' } })
    await flushPromises()
    expect(request).toHaveBeenCalledTimes(5)
    expect(request.mock.calls.at(-1)?.[0]).toMatchObject({ department: '市场部' })

    await wrapper.setProps({ params: {} })
    await flushPromises()
    expect(request).toHaveBeenCalledTimes(6)
    expect(request.mock.calls.at(-1)?.[0]).not.toHaveProperty('department')

    await wrapper.setProps({
      params: { department: '财务部' },
      search: { defaultValue: { department: '默认部门', name: '默认姓名' } },
    })
    await flushPromises()
    expect(request.mock.calls.at(-1)?.[0]).toMatchObject({
      department: '财务部',
      name: '张',
    })
    vm.resetSearch()
    await flushPromises()
    expect(request.mock.calls.at(-1)?.[0]).toMatchObject({
      department: '财务部',
      name: '默认姓名',
    })
  })

  it('keeps controlled searchModel values above defaults and params', async () => {
    const request = vi.fn().mockResolvedValue({ data: rows, total: rows.length })
    const wrapper = mount(ProTableV2, {
      props: {
        columns,
        rowKey: 'id',
        request,
        simple: false,
        params: { name: '参数值' },
        searchModel: { name: '外部模型值' },
        search: { defaultValue: { name: '默认值', status: 1 } },
      },
    })
    await flushPromises()
    expect(request.mock.calls.at(-1)?.[0]).toMatchObject({ name: '外部模型值', status: 1 })
    const vm = wrapper.vm as unknown as ProTableV2Instance
    await wrapper.setProps({ searchModel: { name: '新外部值' } })
    await flushPromises()
    expect(vm.searchFormRef?.getModel()).toMatchObject({ name: '新外部值' })
  })

  it('accepts plain interface rows and does not slice remote page data', async () => {
    interface UserRow {
      id: number
      name: string
      status: number
    }
    const remoteRows: UserRow[] = [
      { id: 41, name: '当前页第一条', status: 1 },
      { id: 42, name: '当前页第二条', status: 0 },
    ]
    const wrapper = mount(ProTableV2, {
      props: {
        columns,
        data: remoteRows,
        rowKey: 'id',
        remote: true,
        pagination: { page: 2, pageSize: 2, itemCount: 50 },
      },
    })
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
    expect(wrapper.text()).toContain('共 50 条')
    await wrapper.find('button[aria-label="第 3 页"]').trigger('click')
    expect(wrapper.emitted('update:page')?.[0]).toEqual([3])
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
  })

  it('clears params-backed search keys when the query input is emptied', async () => {
    const request = vi.fn().mockResolvedValue({ data: rows, total: 2 })
    const wrapper = mount(ProTableV2, {
      props: {
        columns,
        rowKey: 'id',
        request,
        simple: false,
        params: { name: '初始参数' },
        search: { showAdvancedButton: false },
      },
    })
    await flushPromises()
    const nameInput = wrapper.find('input[placeholder="请输入姓名"]')
    await nameInput.setValue('')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    const lastParams = request.mock.calls.at(-1)?.[0]
    expect(lastParams).not.toHaveProperty('name')
  })

  it('selects current page rows and exposes selected data', async () => {
    const wrapper = mount(ProTableV2, {
      props: { columns, data: rows, rowKey: 'id' },
      attachTo: document.body,
    })
    const checkboxes = wrapper.findAll('tbody input[type="checkbox"]')
    await checkboxes[0].setValue(true)
    const vm = wrapper.vm as unknown as ProTableV2Instance
    expect(vm.checkedRowKeys).toEqual([1])
    expect(vm.selectedRows[0].name).toBe('张三')

    const headerCheckbox = wrapper.find('thead input[type="checkbox"]')
    await headerCheckbox.setValue(true)
    expect(new Set(vm.checkedRowKeys)).toEqual(new Set([1, 2]))
    await headerCheckbox.setValue(false)
    expect(vm.checkedRowKeys).toEqual([])
    wrapper.unmount()
  })

  it('selects and clears all rows on the current page', async () => {
    const wrapper = mount(ProTableV2, {
      props: { columns, data: rows, rowKey: 'id' },
    })
    const headerCheckbox = wrapper.find('thead input[type="checkbox"]')
    await headerCheckbox.setValue(true)
    const vm = wrapper.vm as unknown as ProTableV2Instance
    expect(vm.checkedRowKeys).toEqual([1, 2])
    expect(vm.selectedRows).toHaveLength(2)
    await headerCheckbox.setValue(false)
    expect(vm.checkedRowKeys).toEqual([])
    expect(vm.selectedRows).toEqual([])
  })

  it('renders custom search controls and emits submitted values', async () => {
    const wrapper = mount(ProTableV2, {
      props: {
        columns: [
          ...columns,
          {
            key: 'keyword',
            title: '关键词',
            valueType: 'custom',
            formRender: (_key, model) => h('input', {
              class: 'custom-keyword',
              value: String(model.keyword ?? ''),
              onInput: (event: Event) => { model.keyword = (event.target as HTMLInputElement).value },
            }),
          },
        ],
        data: rows,
        simple: false,
        search: { showAdvancedButton: false },
      },
    })
    const customInput = wrapper.find('.custom-keyword')
    expect(customInput.exists()).toBe(true)
    await customInput.setValue('自定义值')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('submit')?.[0]?.[0]).toMatchObject({ keyword: '自定义值' })
  })

  it('supports imperative column, data, loading and selection methods', async () => {
    const wrapper = mount(ProTableV2, {
      props: { columns, data: rows, rowKey: 'id' },
    })
    // 验证 defineComponent 暴露的真实实例类型，而不是仅测试手动接口断言
    const typedVm = wrapper.vm as unknown as ProTableV2ComponentInstance
    void typedVm.reload()
    typedVm.setSearch({ name: '类型检查' })
    const vm = wrapper.vm as unknown as ProTableV2Instance
    vm.setSelectedRowKeys([2])
    expect(vm.checkedRowKeys).toEqual([2])
    vm.setSelectedRows([{ id: 1, name: '张三' }])
    expect(vm.checkedRowKeys).toEqual([1])
    vm.setRowSelection({ selectedRowKeys: [2] })
    expect(vm.rowSelectionState.checkedRowKeys).toEqual([2])
    vm.setTableData([{ id: 3, name: '王五' }])
    await flushPromises()
    expect(wrapper.text()).toContain('王五')
    vm.setLoading(true)
    await flushPromises()
    expect(wrapper.text()).toContain('加载中')
    vm.setLoading(false)
    vm.setColumns([{ key: 'name', title: '仅姓名' }])
    await flushPromises()
    expect(wrapper.text()).toContain('仅姓名')
    expect(wrapper.text()).not.toContain('编辑-张三')
  })

  it('restores column widths and settings from isolated storage keys', async () => {
    window.localStorage.setItem('pro-table:column-width:first', JSON.stringify({ name: 220 }))
    const wrapper = mount(ProTableV2, {
      props: { columns, data: rows, rowKey: 'id', columnStorageKey: 'first' },
    })
    await flushPromises()
    const nameHeader = wrapper.findAll('th').find(header => header.text().includes('姓名'))
    expect(nameHeader?.attributes('style')).toContain('width: 220px')
    const vm = wrapper.vm as unknown as ProTableV2Instance
    vm.setColumnsState({ order: ['name'], hidden: ['status'], declaredOrder: ['selection', 'name', 'status', 'actions'] })
    await flushPromises()
    expect(window.localStorage.getItem('pro-table:column-setting:first')).toContain('"hidden":["status"]')
    vm.setColumnsState(null)
    expect(window.localStorage.getItem('pro-table:column-setting:first')).toBeNull()
  })

  it('supports keyboard column resizing and persists the width', async () => {
    const wrapper = mount(ProTableV2, {
      props: { columns, data: rows, rowKey: 'id', columnStorageKey: 'resize' },
    })
    const separator = wrapper.find('[role="separator"][aria-label="调整姓名列宽"]')
    expect(separator.exists()).toBe(true)
    const initialWidth = Number(separator.attributes('aria-valuenow'))
    await separator.trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()
    expect(Number(separator.attributes('aria-valuenow'))).toBe(initialWidth + 10)
    expect(JSON.parse(window.localStorage.getItem('pro-table:column-width:resize') ?? '{}').name).toBe(initialWidth + 10)
    await separator.trigger('dblclick')
    await flushPromises()
    expect(window.localStorage.getItem('pro-table:column-width:resize')).toBe('{}')

    await wrapper.setProps({
      columns: [{ key: 'name', title: '姓名', width: 140, minWidth: 130, maxWidth: 150 }],
    })
    const bounded = wrapper.find('[role="separator"][aria-label="调整姓名列宽"]')
    for (let index = 0; index < 8; index += 1) await bounded.trigger('keydown', { key: 'ArrowRight' })
    expect(Number(bounded.attributes('aria-valuenow'))).toBe(150)
    for (let index = 0; index < 8; index += 1) await bounded.trigger('keydown', { key: 'ArrowLeft' })
    expect(Number(bounded.attributes('aria-valuenow'))).toBe(130)
  })

  it('exposes searchRef through a getter and resets the query model', async () => {
    const wrapper = mount(ProTableV2, {
      props: {
        columns,
        data: rows,
        rowKey: 'id',
        simple: false,
        search: { defaultValue: { name: '默认' } },
      },
    })
    await flushPromises()
    const vm = wrapper.vm as unknown as ProTableV2Instance
    expect(vm.searchRef).toBeInstanceOf(HTMLElement)
    vm.setForm({ name: '临时' })
    await flushPromises()
    vm.resetSearch()
    await flushPromises()
    const input = wrapper.find('input[placeholder="请输入姓名"]')
    expect((input.element as HTMLInputElement).value).toBe('默认')
  })

  it('sorts local data before pagination and changes page size through the pager', async () => {
    const localRows = [
      { id: 1, name: 'Charlie', status: 1 },
      { id: 2, name: 'Alice', status: 0 },
      { id: 3, name: 'Bob', status: 1 },
    ]
    const wrapper = mount(ProTableV2, {
      props: { columns, data: localRows, rowKey: 'id', pagination: { pageSize: 1, pageSizes: [1, 3] } },
    })
    const nameHeader = wrapper.findAll('th').find(header => header.text().includes('姓名'))
    await nameHeader?.trigger('click')
    const firstPage = wrapper.findAll('tbody tr').map(row => row.text())
    expect(firstPage).toHaveLength(1)
    expect(firstPage[0]).toContain('Alice')
    const nextPage = wrapper.find('button[aria-label="第 2 页"]')
    await nextPage.trigger('click')
    expect(wrapper.text()).toContain('Bob')
    await nameHeader?.trigger('click')
    await wrapper.find('button[aria-label="第 1 页"]').trigger('click')
    expect(wrapper.text()).toContain('Charlie')

    const sizeSelect = wrapper.find('select[aria-label="每页条数"]')
    await sizeSelect.setValue('3')
    expect(wrapper.findAll('tbody tr')).toHaveLength(3)
  })

  it('prunes keys from previous request pages unless preservation is enabled', async () => {
    const request = vi.fn(async (params: { current: number }) => ({
      data: params.current === 1 ? [rows[0]] : [rows[1]],
      total: 20,
    }))
    const wrapper = mount(ProTableV2, {
      props: {
        columns,
        rowKey: 'id',
        request,
        pagination: { pageSize: 1, showSizePicker: false },
      },
    })
    await flushPromises()
    const vm = wrapper.vm as unknown as ProTableV2Instance
    vm.setSelectedRowKeys([1])
    expect(vm.checkedRowKeys).toEqual([1])
    await wrapper.find('button[aria-label="第 2 页"]').trigger('click')
    await flushPromises()
    expect(vm.checkedRowKeys).toEqual([])

    await wrapper.setProps({ preserveSelectedRowKeys: true })
    vm.setSelectedRowKeys([1, 2])
    await vm.reload()
    expect(vm.checkedRowKeys).toEqual([1, 2])
    expect(vm.selectedRows).toEqual([rows[1]])
  })

  it('exposes pagination, loading and query form state through instance methods', async () => {
    const request = vi.fn().mockResolvedValue({ data: rows, total: 50 })
    const wrapper = mount(ProTableV2, {
      props: { columns, rowKey: 'id', request, simple: false },
    })
    await flushPromises()
    const vm = wrapper.vm as unknown as ProTableV2Instance
    expect(vm.searchFormRef?.getModel()).toMatchObject({ name: '', status: null })
    vm.searchFormRef?.setModel({ name: '李四' })
    await flushPromises()
    vm.searchFormRef?.submit()
    await flushPromises()
    expect(request.mock.calls.at(-1)?.[0]).toMatchObject({ name: '李四', current: 1 })

    vm.setPagination({ current: 3, pageSize: 20 })
    await flushPromises()
    expect(request.mock.calls.at(-1)?.[0]).toMatchObject({ current: 3, pageSize: 20 })
  })

  it('shows a recoverable error state when the initial request fails', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const request = vi.fn().mockRejectedValue(new Error('network unavailable'))
    const wrapper = mount(ProTableV2, { props: { columns, rowKey: 'id', request } })
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toContain('数据加载失败')
    expect(wrapper.text()).toContain('暂无数据')
    consoleError.mockRestore()
  })

  it('recomputes responsive grid columns and honors explicit gridCols', async () => {
    const wrapper = mount(ProTableV2, {
      props: { columns, data: rows, simple: false },
    })
    const grid = () => wrapper.find('form > div').attributes('style')
    await nextTick()
    resizeObserverInstances[0].emitWidth(360)
    await flushPromises()
    expect(grid()).toContain('repeat(1')
    resizeObserverInstances[0].emitWidth(1100)
    await flushPromises()
    expect(grid()).toContain('repeat(3')
    resizeObserverInstances[0].emitWidth(3500)
    await flushPromises()
    expect(grid()).toContain('repeat(6')
    wrapper.unmount()
    expect(resizeObserverInstances[0].disconnected).toBe(true)

    const explicit = mount(ProTableV2, {
      props: { columns, data: rows, simple: false, search: { gridCols: 2 } },
    })
    await nextTick()
    resizeObserverInstances[1].emitWidth(3500)
    await flushPromises()
    expect(explicit.find('form > div').attributes('style')).toContain('repeat(2')
    explicit.unmount()
  })

  it('moves columns using the current customized order and resets widths', async () => {
    window.localStorage.setItem('pro-table:column-width:move', JSON.stringify({ name: 220 }))
    const wrapper = mount(ProTableV2, {
      props: {
        columns,
        data: rows,
        rowKey: 'id',
        simple: false,
        columnStorageKey: 'move',
        toolbar: { columnSetting: true },
      },
      attachTo: document.body,
    })
    const vm = wrapper.vm as unknown as ProTableV2Instance
    vm.setColumnsState({
      order: ['status', 'name', 'selection', 'actions'],
      hidden: [],
      declaredOrder: ['selection', 'name', 'status', 'actions'],
    })
    await flushPromises()
    const settingsTrigger = wrapper.find('button[aria-label="列设置"]')
    await settingsTrigger.trigger('click')
    await wrapper.find('button[aria-label="下移status"]').trigger('click')
    expect(JSON.parse(window.localStorage.getItem('pro-table:column-setting:move') ?? '{}').order)
      .toEqual(['name', 'status', 'selection', 'actions'])
    await wrapper.find('button[aria-label="重置列设置和列宽"]').trigger('click')
    expect(window.localStorage.getItem('pro-table:column-width:move')).toBeNull()
    expect(window.localStorage.getItem('pro-table:column-setting:move')).toBeNull()
    await wrapper.find('input[aria-label="显示选择"]').trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('input[aria-label="显示选择"]').exists()).toBe(false)
    expect(document.activeElement).toBe(settingsTrigger.element)
    wrapper.unmount()
  })

  it('applies imperative column order without a legacy declaration snapshot', async () => {
    const wrapper = mount(ProTableV2, {
      props: { columns, data: rows, simple: false, toolbar: { columnSetting: true } },
    })
    const vm = wrapper.vm as unknown as ProTableV2Instance
    vm.setColumnsState({ order: ['status', 'name'], hidden: ['actions'] })
    await flushPromises()
    const headers = wrapper.findAll('thead th').map(header => header.text())
    expect(headers.findIndex(header => header.includes('状态')))
      .toBeLessThan(headers.findIndex(header => header.includes('姓名')))
    expect(wrapper.text()).not.toContain('操作')

    await wrapper.find('button[aria-label="列设置"]').trigger('click')
    expect(wrapper.find('input[aria-label="显示操作"]').exists()).toBe(true)
  })

  it('renders toolbar and toolbar-extra slots and emits toolbar actions', async () => {
    const wrapper = mount(ProTableV2, {
      props: {
        columns,
        data: rows,
        simple: false,
        title: '插槽表格',
        toolbar: { create: true, refresh: true },
      },
      slots: {
        toolbar: () => h('button', { class: 'custom-tool' }, '自定义工具'),
        'toolbar-extra': () => h('span', { class: 'custom-extra' }, '额外信息'),
      },
    })
    expect(wrapper.find('.custom-tool').text()).toBe('自定义工具')
    expect(wrapper.find('.custom-extra').text()).toBe('额外信息')
    await wrapper.find('button[aria-label="新建"]').trigger('click')
    expect(wrapper.emitted('create')).toHaveLength(1)
  })

  it('warns once when multiple tables share a route-based storage key', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const mountRoutedTable = () => mount(ProTableV2, {
      props: { columns, data: rows },
      global: { config: { globalProperties: { $route: { name: 'shared-users' } } } },
    })
    const first = mountRoutedTable()
    const second = mountRoutedTable()
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0]?.[0]).toContain('shared-users')
    first.unmount()
    second.unmount()
    warn.mockRestore()
  })

  it('keeps all existing imperative method names available', () => {
    const wrapper = mount(ProTableV2, { props: { columns, data: rows, rowKey: 'id' } })
    const vm = wrapper.vm as unknown as ProTableV2Instance
    const methods: (keyof ProTableV2Instance)[] = [
      'reload', 'setColumns', 'setSearch', 'setForm', 'setPagination', 'setTableData',
      'setLoading', 'setSelectedRowKeys', 'setSelectedRows', 'setRowSelection', 'setColumnsState',
    ]
    methods.forEach(method => expect(typeof vm[method]).toBe('function'))
  })
})

describe('ProTableV2 controlled selection', () => {
  it('keeps checked keys in sync with parent updates', async () => {
    const controlledKeys = ref<(string | number)[]>([])
    const Host = defineComponent({
      setup() {
        return () => h(ProTableV2, {
          columns,
          data: rows,
          rowKey: 'id',
          checkedRowKeys: controlledKeys.value,
          'onUpdate:checkedRowKeys': (keys: (string | number)[]) => { controlledKeys.value = keys },
        })
      },
    })
    const wrapper = mount(Host)
    const firstCheckbox = wrapper.findAll('tbody input[type="checkbox"]')[0]
    await firstCheckbox.setValue(true)
    expect(controlledKeys.value).toEqual([1])
    controlledKeys.value = [2]
    await flushPromises()
    const vm = wrapper.findComponent(ProTableV2).vm as unknown as ProTableV2Instance
    expect(vm.checkedRowKeys).toEqual([2])
  })
})
