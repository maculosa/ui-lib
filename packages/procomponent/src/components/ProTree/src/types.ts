import type { TreeOption } from 'naive-ui'
import type { PropType, VNodeChild } from 'vue'

/** 树节点 key */
export type ProTreeKey = string | number

/** renderLabel / 插槽的作用域 */
export interface ProTreeNodeInfo {
  option: TreeOption
  checked: boolean
  selected: boolean
}

/** 自定义节点操作区渲染 */
export type ProTreeNodeActions = (option: TreeOption, info: ProTreeNodeInfo) => VNodeChild

/** 自定义搜索匹配规则 */
export type ProTreeFilter = (pattern: string, option: TreeOption) => boolean

/**
 * ProTree 组件 Props 定义
 * @const proTreeProps
 */
export const proTreeProps = {
  /**
   * 树数据
   * @type {TreeOption[]}
   */
  data: {
    type: Array as PropType<TreeOption[]>,
    default: () => [],
  },
  /**
   * 树标题
   * @type {string}
   */
  title: {
    type: String,
    default: '',
  },
  /**
   * 节点 key 字段名
   * @type {string}
   */
  keyField: {
    type: String,
    default: 'key',
  },
  /**
   * 节点文本字段名
   * @type {string}
   */
  labelField: {
    type: String,
    default: 'label',
  },
  /**
   * 子节点字段名
   * @type {string}
   */
  childrenField: {
    type: String,
    default: 'children',
  },
  /**
   * 显示搜索框，输入时按 filter 过滤并高亮命中文本
   * @type {boolean}
   */
  searchable: {
    type: Boolean,
    default: false,
  },
  /**
   * 搜索框占位文案
   * @type {string}
   */
  searchPlaceholder: {
    type: String,
    default: '搜索节点',
  },
  /**
   * 显示「展开全部 / 折叠全部」工具栏
   * @type {boolean}
   */
  showToolbar: {
    type: Boolean,
    default: false,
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
   * 高亮 / 过滤关键词；searchable 时由搜索框接管
   * @type {string}
   */
  pattern: {
    type: String,
    default: undefined,
  },
  /**
   * 自定义搜索匹配规则，默认按 labelField 字段做不区分大小写的包含匹配
   * @type {ProTreeFilter}
   */
  filter: {
    type: Function as PropType<ProTreeFilter>,
  },
  /**
   * 自定义节点操作区，悬停节点时显示
   * @type {ProTreeNodeActions}
   */
  nodeActions: {
    type: Function as PropType<ProTreeNodeActions>,
  },
  /**
   * 展开的节点 key（受控）
   * @type {ProTreeKey[]}
   */
  expandedKeys: {
    type: Array as PropType<ProTreeKey[]>,
    default: undefined,
  },
  /**
   * 默认展开的节点 key
   * @type {ProTreeKey[]}
   */
  defaultExpandedKeys: {
    type: Array as PropType<ProTreeKey[]>,
    default: () => [],
  },
  /**
   * 首次拿到数据时展开全部节点
   * @type {boolean}
   */
  defaultExpandAll: {
    type: Boolean,
    default: false,
  },
}

export type ProTreeProps = typeof proTreeProps

/** ProTree 通过 expose 暴露给父组件的实例 API */
export interface ProTreeInstance {
  /** 展开全部节点 */
  expandAll: () => void
  /** 折叠全部节点 */
  collapseAll: () => void
  /** 设置搜索关键词 */
  search: (keyword: string) => void
  /** 清空搜索关键词 */
  clearSearch: () => void
  /** 当前展开的节点 key */
  getExpandedKeys: () => ProTreeKey[]
  /** 当前生效的搜索 / 高亮关键词 */
  getPattern: () => string
  /** 滚动到指定节点 */
  scrollTo: (...args: Parameters<import('naive-ui').TreeInst['scrollTo']>) => void
  /** 当前勾选数据 */
  getCheckedData: () => { keys: ProTreeKey[]; options: Array<TreeOption | null> }
  /** 当前半选数据 */
  getIndeterminateData: () => { keys: ProTreeKey[]; options: Array<TreeOption | null> }
}
