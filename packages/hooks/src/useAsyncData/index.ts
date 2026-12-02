import { ref } from 'vue'
import type { Ref } from 'vue'
import type { OptionsType } from './types'

export interface UseAsyncDataReturn<T> {
    data: Ref<T | null>
    loading: Ref<boolean>
    error: Ref<unknown>
    fetchData: () => Promise<void>
}

/**
 * 异步请求数据的 Hook
 * @param requestFn - 请求函数
 * @param options - 配置
 * @param options.immediate - 是否立即执行，默认为 true
 * @returns
 */
export function useAsyncData<T>(requestFn: () => Promise<T>, options?: OptionsType): UseAsyncDataReturn<T> {
    const { immediate = true } = options || {}
    const data = ref<T | null>(null) as Ref<T | null>
    const loading = ref<boolean>(false)
    const error = ref<unknown>(null)

    const fetchData = async () => {
        loading.value = true
        error.value = null
        try {
            const response = await requestFn()
            data.value = response
        } catch (err) {
            error.value = err
        } finally {
            loading.value = false
        }
    }

    if (immediate) {
        fetchData()
    }

    return {
        data,
        loading,
        error,
        fetchData,
    }
}
