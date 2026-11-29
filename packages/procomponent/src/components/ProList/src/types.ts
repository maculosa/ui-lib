import type { PaginationProps } from 'naive-ui'
import type { PropType } from 'vue'

/** request 模式的查询参数，分页信息与额外参数合并在一层 */
export interface ProListRequestParams {
  /** 当前页，从 1 开始 */
  current: number
  /** 每页条数 */
  pageSize: number
  [key: string]: any
}

/** request 返回值 */
export interface ProListRequestResult<T = any> {
  data: T[]
  /** 总条数，用于计算分页 */
  total?: number
}

/** 列表级远程数据请求 */
export type ProListRequest<T = any> = (
  params: ProListRequestParams,
) => Promise<ProListRequestResult<T>>

/** 行 key：字段名或取值函数 */
export type ProListRowKey = string | ((item: any) => string | number)

/** 自定义渲染列表项 */
export type ProListItemRender = (item: any, index: number) => any

/**
 * ProList 组件 Props 定义
 * @const proListProps
 */
export const proListProps = {
  /**
   * 列表数据；与 request 同时存在时以 request 结果为准
   * @type {any[]}
   */
  data: {
    type: Array as PropType<any[]>,
    default: () => [],
  },
  /**
   * 列表级远程数据请求，传入后由 ProList 托管数据、分页与 loading
   * @type {ProListRequest}
   */
  request: {
    type: Function as PropType<ProListRequest>,
  },
  /**
   * 用于 request 查询的额外参数，一旦变化会回到第一页重新加载
   * @type {Record<string, any>}
   */
  params: {
    type: Object as PropType<Record<string, any>>,
  },
  /**
   * 列表标题
   * @type {string}
   */
  title: {
    type: String,
    default: '',
  },
  /**
   * 加载状态
   * @type {boolean}
   */
  loading: {
    type: Boolean,
    default: false,
  },
  /**
   * 分页配置，传 false 关闭分页
   * @type {false | PaginationProps}
   */
  pagination: {
    type: [Boolean, Object] as PropType<false | PaginationProps>,
    default: () => ({ page: 1, pageSize: 10 }),
  },
  /**
   * 行 key，默认取 item.id
   * @type {ProListRowKey}
   */
  rowKey: {
    type: [String, Function] as PropType<ProListRowKey>,
    default: 'id',
  },
  /**
   * 自定义渲染列表项，也可使用 #item 插槽
   * @type {ProListItemRender}
   */
  renderItem: {
    type: Function as PropType<ProListItemRender>,
  },
  /**
   * 空数据文案
   * @type {string}
   */
  emptyText: {
    type: String,
    default: '暂无数据',
  },
  /**
   * 带边框容器
   * @type {boolean}
   */
  bordered: {
    type: Boolean,
    default: false,
  },
  /**
   * 行悬停高亮
   * @type {boolean}
   */
  hoverable: {
    type: Boolean,
    default: false,
  },
  /**
   * 行之间显示分隔线
   * @type {boolean}
   */
  split: {
    type: Boolean,
    default: true,
  },
}

export type ProListProps = typeof proListProps

/** ProList 通过 expose 暴露给父组件的实例 API */
export interface ProListInstance {
  /** 重新加载数据（request 模式会重新发起请求） */
  reload: () => Promise<void> | void
  /** 覆盖列表数据 */
  setData: (data: any[]) => void
  /** 设置分页信息 */
  setPagination: (pagination: { page?: number; pageSize?: number; itemCount?: number }) => void
  /** 设置 loading 状态 */
  setLoading: (loading: boolean) => void
}
