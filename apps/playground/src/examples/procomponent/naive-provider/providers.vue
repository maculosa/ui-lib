<script setup lang="ts">
import { defineComponent, h } from 'vue'
import { NaiveProvider } from '@banmao/procomponent'
import { NButton, NSpace, useLoadingBar, useMessage, useNotification } from 'naive-ui'

// useMessage 等必须在 Provider 之下的组件中调用，这里用一个内联子组件消费上下文
const Consumer = defineComponent({
  name: 'ProviderConsumer',
  setup() {
    const message = useMessage()
    const notification = useNotification()
    const loadingBar = useLoadingBar()

    return () =>
      h(NSpace, {}, () => [
        h(
          NButton,
          { onClick: () => message.success('左下角消息，最多同时 2 条') },
          () => 'message',
        ),
        h(
          NButton,
          {
            onClick: () =>
              notification.success({
                title: '通知',
                content: '右上角弹出，最多同时 2 条',
                duration: 2500,
              }),
          },
          () => 'notification',
        ),
        h(
          NButton,
          {
            onClick: () => {
              loadingBar.start()
              window.setTimeout(() => loadingBar.finish(), 800)
            },
          },
          () => 'loadingBar',
        ),
      ])
  },
})

const messageConfig = { placement: 'bottom-left', max: 2 } as const
const notificationConfig = { placement: 'top-right', max: 2 } as const
const loadingBarConfig = { loadingBarStyle: { loading: { background: '#7c5cff' } } } as const
</script>

<template>
  <NaiveProvider
    :message="messageConfig"
    :notification="notificationConfig"
    :loading-bar="loadingBarConfig"
  >
    <Consumer />
  </NaiveProvider>
</template>
