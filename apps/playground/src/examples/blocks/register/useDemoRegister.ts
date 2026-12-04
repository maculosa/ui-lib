import { ref } from 'vue'
import { useMessage } from 'naive-ui'
import { t } from '@/locales'
import { DEMO_REGISTER_DELAY } from './constants'

export interface RegisterPayload {
  name: string
  email: string
}

/**
 * 注册演示：模拟异步提交，并通过 toast 反馈成功或失败。
 * error@banmao.cc 用于演示服务端错误分支，其余邮箱正常成功。
 */
export function useDemoRegister() {
  const message = useMessage()
  const submitting = ref(false)
  const done = ref(false)
  const submittedName = ref('')

  async function register(payload: RegisterPayload) {
    if (submitting.value) return
    submitting.value = true
    await new Promise(resolve => setTimeout(resolve, DEMO_REGISTER_DELAY))
    submitting.value = false

    if (payload.email.trim().toLowerCase() === 'error@banmao.cc') {
      message.error(t('blocks.register.serverError'))
      return
    }

    submittedName.value = payload.name
    done.value = true
    message.success(t('blocks.register.successToast', { name: payload.name }))
  }

  function reset() {
    done.value = false
    submittedName.value = ''
  }

  return { submitting, done, submittedName, register, reset }
}

/**
 * 区块内链接按既有演示约定处理：拦截尚未提供的路由并给出提示，避免死链。
 */
export function useDemoLinkGuard() {
  const message = useMessage()
  const demoLinks: Record<string, string> = {
    '/signin': 'blocks.register.demoLoginUnavailable',
    '/terms': 'blocks.register.demoTermsUnavailable',
    '/privacy': 'blocks.register.demoPrivacyUnavailable',
  }

  function handleDemoLink(event: MouseEvent) {
    const target = event.target as Element | null
    const anchor = target?.closest('a')
    if (!anchor) return
    const href = anchor.getAttribute('href')
    if (!href) return
    const key = demoLinks[href.split('?')[0]]
    if (!key) return
    event.preventDefault()
    message.info(t(key))
  }

  return { handleDemoLink }
}
