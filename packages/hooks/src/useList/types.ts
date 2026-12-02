import type { Ref } from 'vue'

export interface ListResponseAdapterResult {
  /** 业务状态码；未提供时视为成功 */
  status?: number
  /** 业务数据，默认取响应中的 data，不存在时使用整个响应 */
  data: any
}

export interface OptionsType<T = any> {
  requestError?: () => void
  requestSuccess?: () => void
  callback?: (data: any) => CallbackResult
  filterOption?: Ref<T>
  exportRequestFn?: (...args: any) => Promise<any>
  /** 不立即执行请求获取数据 */
  immediate?: boolean
  /** 请求响应码 */
  code?: number
  /** 把内部请求参数转换为后端需要的参数结构 */
  requestAdapter?: (params: Record<string, any>) => any
  /** 把任意响应转换为 { status, data }，未提供时兼容 { status, data } 与直接返回数据两种形式 */
  responseAdapter?: (response: any) => ListResponseAdapterResult
  /** pagination 分页显示配置， 如果不配置，默认显示所有分页选项 */
  pagination?: {
    displayOrder?: PaginationDisplayOrder[]
    pageSizes?: number[]
    pageSize?: number
  }
}

export type PaginationDisplayOrder = 'pages' | 'size-picker' | 'quick-jumper'

export interface CallbackResult {
  list: any[]
  total: number
  pageSize: number
  pageNum: number
}
