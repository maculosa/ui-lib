import { ref, shallowRef, type ComputedRef, type Ref } from 'vue'
import type {
  ProTableRequest,
  ProTableRequestResult,
  ProTableSorter,
} from '../types'

/** 分页状态，current 从 1 开始 */
export interface PaginationState {
  /** 当前页 */
  current: number
  /** 每页条数 */
  pageSize: number
  /** 总条数 */
  itemCount?: number
}

/**
 * 归一化 request 响应，兼容 data/list 和 total/itemCount。
 * @param result 请求结果
 * @returns 标准列表与总数
 */
export function normalizeRequestResult<T>(
  result: ProTableRequestResult<T> | null | undefined,
): { rows: T[]; total?: number } {
  const rows = Array.isArray(result?.data)
    ? result.data
    : Array.isArray(result?.list)
      ? result.list
      : []
  const total = typeof result?.total === 'number' ? result.total : result?.itemCount
  return { rows, total: typeof total === 'number' ? total : undefined }
}

/** useProTableData 的配置 */
export interface UseProTableDataOptions<T> {
  /** 远程请求函数 */
  request: ComputedRef<ProTableRequest<T> | undefined>
  /** 查询参数与搜索模型的合并结果 */
  query: ComputedRef<Record<string, unknown>>
  /** 分页状态 */
  pagination: Ref<PaginationState>
  /** 当前排序 */
  sorter: Ref<ProTableSorter | null>
  /** 当前工具栏筛选 */
  filters: Ref<Record<string, unknown>>
}

/**
 * 管理 ProTable 远程请求、竞态保护、loading 和错误状态。
 * @param options 请求依赖的响应式状态
 * @returns 数据、加载状态、错误及请求控制方法
 */
export function useProTableData<T>(
  options: UseProTableDataOptions<T>,
) {
  const rows = shallowRef<T[]>([])
  const requestLoading = ref(false)
  const error = ref<unknown>(null)
  let requestSequence = 0

  /**
   * 执行远程请求；仅最后一次请求可以写入状态。
   * @param resetPage 是否先回到第一页
   */
  async function runRequest(resetPage = false): Promise<void> {
    const request = options.request.value
    if (!request) return
    if (resetPage) options.pagination.value.current = 1

    const sequence = ++requestSequence
    requestLoading.value = true
    error.value = null
    try {
      const result = await request(
        {
          ...options.query.value,
          current: options.pagination.value.current,
          pageSize: options.pagination.value.pageSize,
        },
        options.sorter.value,
        options.filters.value,
      )
      if (sequence !== requestSequence) return
      const normalized = normalizeRequestResult(result)
      rows.value = normalized.rows
      if (normalized.total !== undefined) {
        options.pagination.value.itemCount = normalized.total
      }
    } catch (requestError) {
      if (sequence === requestSequence) {
        error.value = requestError
        console.error('[ProTableV2] request failed:', requestError)
      }
    } finally {
      if (sequence === requestSequence) requestLoading.value = false
    }
  }

  /**
   * 覆盖当前表格数据，不触发请求。
   * @param data 新数据
   */
  function setTableData(data: T[]): void {
    rows.value = Array.isArray(data) ? data : []
  }

  return {
    rows,
    requestLoading,
    error,
    runRequest,
    setTableData,
  }
}
