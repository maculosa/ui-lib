<script setup lang="tsx">
import { h, ref } from 'vue'
import { NButton, NTag } from 'naive-ui'
import { ProTableV2 } from '@banmao/procomponent/v2'
import type {
  ProTableColumn,
  ProTableRequestParams,
  ProTableV2Instance,
} from '@banmao/procomponent/v2'

interface UserRow {
  id: number
  name: string
  department: string
  status: number
  amount: number
  createdAt: string
}

const tableRef = ref<ProTableV2Instance | null>(null)
const checkedKeys = ref<(string | number)[]>([])

const columns: ProTableColumn<UserRow>[] = [
  { type: 'selection', key: 'selection', width: 48, fixed: 'left', hideInSearch: true },
  { type: 'index', key: 'index', title: '#', width: 64, hideInSearch: true },
  { key: 'name', title: '姓名', width: 140, sorter: true, order: 30 },
  { key: 'department', title: '部门', width: 180, order: 20 },
  {
    key: 'status',
    title: '状态',
    width: 120,
    valueType: 'select',
    order: 10,
    options: [
      { label: '启用', value: 1 },
      { label: '停用', value: 0 },
    ],
    render: row => h(NTag, { type: row.status === 1 ? 'success' : 'default', size: 'small' }, {
      default: () => row.status === 1 ? '启用' : '停用',
    }),
  },
  { key: 'amount', title: '金额', width: 150, valueType: 'digit', sorter: true, hideInSearch: true },
  { key: 'createdAt', title: '创建日期', width: 180, valueType: 'date', hideInSearch: true },
  {
    key: 'actions',
    title: '操作',
    width: 160,
    fixed: 'right',
    hideInSearch: true,
    render: row => h('div', { class: 'flex gap-2' }, [
      h(NButton, { size: 'tiny', text: true, type: 'primary' }, { default: () => `编辑 ${row.name}` }),
      h(NButton, { size: 'tiny', text: true, type: 'error' }, { default: () => '删除' }),
    ]),
  },
]

const departments = ['产品研发部', '市场部', '财务部', '运营部', '客户成功部']
const names = ['张三', '李四', '王五', '赵六', '陈七', '周八', '吴九', '郑十']
const allRows: UserRow[] = Array.from({ length: 86 }, (_, index) => ({
  id: index + 1,
  name: names[index % names.length] + (index + 1),
  department: departments[index % departments.length],
  status: index % 3 === 0 ? 0 : 1,
  amount: Math.round((index + 1) * 1234.56 * 100) / 100,
  createdAt: `2026-12-${String((index % 28) + 1).padStart(2, '0')}`,
}))

/**
 * 模拟服务端分页、筛选和排序。
 * @param params ProTable 查询参数
 * @param sorter 排序信息
 * @returns 当前页数据与总数
 */
async function request(
  params: ProTableRequestParams,
  sorter: { columnKey?: string | number; order?: string | false } | null,
) {
  await new Promise(resolve => setTimeout(resolve, 260))
  let filtered = [...allRows]
  if (params.name) {
    filtered = filtered.filter(row => row.name.includes(String(params.name)))
  }
  if (params.department) {
    filtered = filtered.filter(row => row.department === params.department)
  }
  if (params.status !== undefined && params.status !== null && params.status !== '') {
    filtered = filtered.filter(row => row.status === params.status)
  }
  if (sorter?.order && sorter.columnKey) {
    const key = String(sorter.columnKey) as keyof UserRow
    filtered.sort((left, right) => {
      const result = Number(left[key]) - Number(right[key])
      return sorter.order === 'descend' ? -result : result
    })
  }
  const current = Number(params.current ?? 1)
  const pageSize = Number(params.pageSize ?? 10)
  return {
    data: filtered.slice((current - 1) * pageSize, current * pageSize),
    total: filtered.length,
  }
}
</script>

<template>
  <div class="flex flex-col gap-4 p-6">
    <header>
      <h1 class="text-2xl font-semibold">ProTable V2</h1>
      <p class="mt-1 text-sm text-gray-500">
        TanStack Table + Tailwind CSS + shadcn-vue；保留 ProTable 的 request、查询和实例 API。
      </p>
    </header>

    <ProTableV2
      ref="tableRef"
      row-key="id"
      :columns="columns"
      :request="request"
      :checked-row-keys="checkedKeys"
      :pagination="{ pageSize: 10, pageSizes: [10, 20, 50] }"
      :search="{
        defaultValue: { department: '产品研发部' },
        gridCols: 3,
        showAdvancedButton: true,
      }"
      :toolbar="{
        create: true,
        delete: true,
        export: true,
        print: true,
        density: true,
        fullscreen: true,
        columnSetting: true,
        sort: true,
        filter: true,
      }"
      column-storage-key="playground-v2-users"
      title="用户列表"
      :simple="false"
      @update:checked-row-keys="keys => checkedKeys = keys"
      @create="tableRef?.setSearch({ name: '新用户' })"
      @delete="keys => console.log('delete', keys)"
      @export-data="params => console.log('export', params)"
    >
      <template #toolbar>
        <button
          type="button"
          class="rounded-md border px-3 py-1.5 text-xs hover:bg-gray-50"
          @click="tableRef?.reload()"
        >
          自定义刷新
        </button>
      </template>
      <template #toolbar-extra>
        <span class="text-xs text-gray-500">已选择 {{ checkedKeys.length }} 行</span>
      </template>
    </ProTableV2>
  </div>
</template>
