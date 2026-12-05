import { computed, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useProTableData, type PaginationState } from '../src/v2/pro-table/composables/useProTableData'

/**
 * 创建可手动完成的延迟 Promise。
 * @returns promise 与 resolve 函数
 */
function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(done => { resolve = done })
  return { promise, resolve }
}

describe('useProTableData', () => {
  it('ignores stale responses from an earlier request and clears loading for the latest one', async () => {
    const first = deferred<{ data: { id: number }[]; total: number }>()
    const second = deferred<{ data: { id: number }[]; total: number }>()
    const request = vi.fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)
    const pagination = ref<PaginationState>({ current: 1, pageSize: 10, itemCount: 0 })
    const data = useProTableData({
      request: computed(() => request),
      query: computed(() => ({})),
      pagination,
      sorter: ref(null),
      filters: ref({}),
    })

    const firstRun = data.runRequest()
    const secondRun = data.runRequest()
    second.resolve({ data: [{ id: 2 }], total: 20 })
    await secondRun
    expect(data.rows.value).toEqual([{ id: 2 }])
    expect(data.requestLoading.value).toBe(false)

    first.resolve({ data: [{ id: 1 }], total: 10 })
    await firstRun
    expect(data.rows.value).toEqual([{ id: 2 }])
    expect(pagination.value.itemCount).toBe(20)
  })

  it('resets to page one before request', async () => {
    const request = vi.fn().mockResolvedValue({ list: [], total: 0 })
    const pagination = ref<PaginationState>({ current: 4, pageSize: 20 })
    const data = useProTableData({
      request: computed(() => request),
      query: computed(() => ({ name: '张' })),
      pagination,
      sorter: ref({ columnKey: 'name', order: 'ascend' }),
      filters: ref({ status: 1 }),
    })
    await data.runRequest(true)
    expect(pagination.value.current).toBe(1)
    expect(request).toHaveBeenCalledWith(
      { name: '张', current: 1, pageSize: 20 },
      { columnKey: 'name', order: 'ascend' },
      { status: 1 },
    )
  })
})
