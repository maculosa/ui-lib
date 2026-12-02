// import { EnumResponseCode } from '@/enums/responseCode'
import type { OptionsType } from './types'
import { useMessage, type DataTableSortState } from 'naive-ui'
import { computed, onMounted, ref } from 'vue'
import { useExportFile } from '../useExportRemoteFile'
// import { getPagination } from '@/utils'

export function useList<
  T extends (...args: any) => Promise<any>,
>(listRequestFn: T, options: OptionsType = {}) {
  const {
    exportRequestFn,
    filterOption = ref(),
    callback,
    immediate = true,
    code = 200,
    requestAdapter,
    responseAdapter,
    pagination: paginationCfg = {
      displayOrder: ['pages', 'size-picker', 'quick-jumper'],
      pageSizes: [10, 20, 50, 100],
      pageSize: 10,
    }
  } = options

  // 加载态
  const loading = ref(false)
  const pagination = ref({
    page: 1,
    pageSize: paginationCfg.pageSize,
    itemCount: 0,
    showSizePicker: paginationCfg.displayOrder?.includes('size-picker') ?? true,
    pageSizes: paginationCfg.pageSizes || [],
    showQuickJumper: paginationCfg.displayOrder?.includes('quick-jumper') ?? true,
    prefix: (info: any) => `共 ${info.itemCount} 条`,
  })
  // 数据
  const dataSource = ref<any[]>([])

  const searchParams = computed(() => {
    return filterOption.value
  })

  /**
   * 加载数据
   * @param page - 当前页
   * @param pageSize - 页数
   */
  const loadData = async (
    page = pagination.value.page,
    filterParams?: any,
  ) => {
    loading.value = true
    try {
      const params = {
        pageNum: page,
        pageSize: pagination.value.pageSize,
        ...searchParams.value,
        ...filterParams,
      }
      const response = await listRequestFn(requestAdapter ? requestAdapter(params) : params)

      const { status, data } = responseAdapter
        ? responseAdapter(response)
        : {
            status: response?.status,
            data: response != null && typeof response === 'object' && response.data !== undefined
              ? response.data
              : response,
          }

      const payload = (callback && callback(data)) || data
      const list = payload?.list
      const pageNum = payload?.pageNum ?? page
      const total = payload?.total ?? (Array.isArray(list) ? list.length : 0)
      const pageSize = payload?.pageSize ?? pagination.value.pageSize
      if ((status == null || status === code) && Array.isArray(list)) {
        dataSource.value = list
        pagination.value = {
          ...pagination.value,
          page: pageNum,
          itemCount: total,
          pageSize,
        }
      }
      else {
        dataSource.value = []
        pagination.value = {
          ...pagination.value,
          itemCount: 0,
          page: 1,
        }
        throw new Error('list的数据类型错误')
      }
    }
    catch (error) {
      console.error('Error in loadData:', error)
      throw error
    }
    finally {
      loading.value = false
    }
  }

  let message: ReturnType<typeof useMessage> | undefined
  try {
    message = useMessage()
  }
  catch {
    // 没有 NMessageProvider 时仍允许使用其余能力
    message = undefined
  }
  /**
   * 导出文件
   */
  const handleExcelData = async () => {
    if (!exportRequestFn || typeof exportRequestFn !== 'function') {
      throw new Error('当前没有提供exportRequest函数')
    }
    try {
      const { data, fileName } = await exportRequestFn(filterOption.value)
      // eslint-disable-next-line react-hooks/rules-of-hooks
      useExportFile(data, fileName)
      message?.success('成功导出')
    }
    catch (error) {
      console.error('Error in handleExcelData:', error)
      throw error
    }
  }

  /**
   * 更新分页并加载数据
   * @param page - 当前页
   * @param pageSize - 每页条数
   */
  const updatePaginationAndLoadData = (page: number, pageSize?: number) => {
    if (pageSize !== undefined) {
      pagination.value.pageSize = pageSize
    }
    loadData(page)
  }

  const handlePageChange = (page: number) => {
    updatePaginationAndLoadData(page)
  }

  const handlePageSizeChange = (pageSize: number) => {
    updatePaginationAndLoadData(1, pageSize)
  }

  const handleSortChange = (options: DataTableSortState) => {
    if (options.sorter) {
      const sortData = [...dataSource.value].sort((a, b) => {
        if (options.order === 'ascend') {
          return a[options.columnKey] > b[options.columnKey] ? 1 : -1
        }
        if (options.order === 'descend') {
          return a[options.columnKey] < b[options.columnKey] ? 1 : -1
        }
        return 0
      })
      dataSource.value = sortData
    }
  }

  onMounted(() => immediate && loadData(pagination.value.page))

  return {
    dataSource,
    loading,
    pagination,
    handleExcelData,
    handlePageChange,
    handlePageSizeChange,
    handleSortChange,
    loadData,
  }
}
