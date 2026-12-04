import { computed, ref } from 'vue'
import { useMessage } from 'naive-ui'
import { t } from '@/locales'

export const DEMO_LOGIN_DELAY = 800

/**
 * 登录区块示例共用的交互反馈：模拟异步登录、校验失败提示，
 * 以及把示例里尚未接入的注册 / 找回密码 / 微信登录转成可见提示。
 */
export function useDemoLogin() {
  const message = useMessage()
  const loading = ref(false)
  const pendingText = computed(() => t('blocks.demoLoginPending'))

  async function handleFinish(values: Record<string, string>) {
    if (loading.value) return
    loading.value = true
    await new Promise(resolve => setTimeout(resolve, DEMO_LOGIN_DELAY))
    loading.value = false
    message.success(t('blocks.demoLoginSuccess', { name: values.username ?? '' }))
  }

  function handleError() {
    message.error(t('blocks.demoLoginInvalid'))
  }

  function handleWechatFinish() {
    message.info(t('blocks.demoWechatUnavailable'))
  }

  function handleDemoLink(event: MouseEvent) {
    const target = event.target
    if (!(target instanceof Element)) return
    const href = target.closest('a')?.getAttribute('href')
    if (href !== '/signup' && href !== '/forgot') return
    event.preventDefault()
    message.info(
      href === '/signup' ? t('blocks.demoSignupUnavailable') : t('blocks.demoForgotUnavailable')
    )
  }

  return {
    loading,
    pendingText,
    handleFinish,
    handleError,
    handleWechatFinish,
    handleDemoLink,
  }
}
