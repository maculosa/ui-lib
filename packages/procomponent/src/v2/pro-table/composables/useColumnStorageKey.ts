import { getCurrentInstance, onUnmounted } from 'vue'

/** 同一路由下未显式配置 key 的表格共用偏好，因此只提示一次 */
const fallbackKeyUsage = new Map<string, number>()

/**
 * 获取当前路由名称；非 vue-router 环境返回 null。
 * @returns 字符串路由名或 null
 */
function resolveRouteName(): string | null {
  const proxy = getCurrentInstance()?.proxy as unknown as { $route?: { name?: unknown } } | undefined
  const route = proxy?.$route
  return typeof route?.name === 'string' && route.name ? route.name : null
}

/**
 * 为列偏好提供稳定的存储 key。
 * 显式 columnStorageKey 优先；否则使用路由名；无路由时生成仅当前实例有效的随机 key。
 * @param explicitKey 显式存储 key 的读取函数
 * @returns 当前应使用的存储 key
 */
export function useColumnStorageKey(explicitKey: () => string): () => string {
  const routeName = resolveRouteName()
  const randomKey = `auto-${Math.random().toString(36).slice(2, 10)}`

  if (import.meta.env.DEV && !explicitKey() && routeName) {
    const count = (fallbackKeyUsage.get(routeName) ?? 0) + 1
    fallbackKeyUsage.set(routeName, count)
    if (count === 2) {
      console.warn(
        `[ProTableV2] 当前路由下有多个表格使用路由名 "${routeName}" 作为列设置 key，偏好会互相覆盖；请为每个表格传入唯一的 columnStorageKey。`,
      )
    }
    onUnmounted(() => {
      const left = (fallbackKeyUsage.get(routeName) ?? 1) - 1
      if (left > 0) fallbackKeyUsage.set(routeName, left)
      else fallbackKeyUsage.delete(routeName)
    })
  }

  return () => explicitKey() || routeName || randomKey
}
