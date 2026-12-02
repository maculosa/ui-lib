import type { PropType } from 'vue'
import {
  configProviderProps,
  type ConfigProviderProps,
  type DialogProviderProps,
  type LoadingBarProviderProps,
  type MessageProviderProps,
  type ModalProviderProps,
  type NotificationProviderProps,
} from 'naive-ui'

/**
 * 子 Provider 的配置：分别透传给对应的 Naive UI Provider。
 * 不传时对应 Provider 使用 Naive UI 自身默认值。
 */
export interface NaiveProviderChildProps {
  /** 透传给 NMessageProvider */
  message?: MessageProviderProps
  /** 透传给 NNotificationProvider */
  notification?: NotificationProviderProps
  /** 透传给 NDialogProvider */
  dialog?: DialogProviderProps
  /** 透传给 NModalProvider */
  modal?: ModalProviderProps
  /** 透传给 NLoadingBarProvider */
  loadingBar?: LoadingBarProviderProps
}

/**
 * NaiveProvider 组件 Props。
 * 顶层属性（theme / themeOverrides / locale 等）透传给 NConfigProvider，
 * 子 Provider 配置通过 message / notification / dialog / modal / loadingBar 传入。
 */
export type NaiveProviderProps = ConfigProviderProps &
  NaiveProviderChildProps & {
    /**
     * 是否挂载 NGlobalStyle，把主题的背景色与文字色应用到 body
     * @default false
     */
    globalStyle?: boolean
  }

/**
 * NaiveProvider 组件 Props 定义
 */
export const naiveProviderProps = {
  ...configProviderProps,
  /**
   * 是否挂载 NGlobalStyle
   * @default false
   */
  globalStyle: {
    type: Boolean as PropType<NonNullable<NaiveProviderProps['globalStyle']>>,
    default: false,
  },
  /**
   * 透传给 NMessageProvider 的配置
   * @default {}
   */
  message: {
    type: Object as PropType<NonNullable<NaiveProviderProps['message']>>,
    default: () => ({}),
  },
  /**
   * 透传给 NNotificationProvider 的配置
   * @default {}
   */
  notification: {
    type: Object as PropType<NonNullable<NaiveProviderProps['notification']>>,
    default: () => ({}),
  },
  /**
   * 透传给 NDialogProvider 的配置
   * @default {}
   */
  dialog: {
    type: Object as PropType<NonNullable<NaiveProviderProps['dialog']>>,
    default: () => ({}),
  },
  /**
   * 透传给 NModalProvider 的配置
   * @default {}
   */
  modal: {
    type: Object as PropType<NonNullable<NaiveProviderProps['modal']>>,
    default: () => ({}),
  },
  /**
   * 透传给 NLoadingBarProvider 的配置
   * @default {}
   */
  loadingBar: {
    type: Object as PropType<NonNullable<NaiveProviderProps['loadingBar']>>,
    default: () => ({}),
  },
}
