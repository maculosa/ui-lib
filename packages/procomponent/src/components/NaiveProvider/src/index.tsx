import {
  NConfigProvider,
  NDialogProvider,
  NGlobalStyle,
  NLoadingBarProvider,
  NMessageProvider,
  NModalProvider,
  NNotificationProvider,
} from 'naive-ui'
import { defineComponent } from 'vue'
import { naiveProviderProps } from './types'

export default defineComponent({
  name: 'NaiveProvider',
  props: naiveProviderProps,
  setup(props, { slots }) {
    return () => {
      // 顶层属性透传给 NConfigProvider，子 Provider 配置单独取出，避免泄漏成 DOM 属性
      const {
        globalStyle,
        message,
        notification,
        dialog,
        modal,
        loadingBar,
        ...configProviderProps
      } = props

      return (
        <NConfigProvider {...configProviderProps}>
          {globalStyle ? <NGlobalStyle /> : null}
          <NLoadingBarProvider {...loadingBar}>
            <NMessageProvider {...message}>
              <NNotificationProvider {...notification}>
                <NDialogProvider {...dialog}>
                  <NModalProvider {...modal}>{slots.default?.()}</NModalProvider>
                </NDialogProvider>
              </NNotificationProvider>
            </NMessageProvider>
          </NLoadingBarProvider>
        </NConfigProvider>
      )
    }
  },
})
