import { NEmpty, NPagination, NSpin, useMessage, useThemeVars } from 'naive-ui'
import { computed, defineComponent, onMounted, ref, watch } from 'vue'
import { proListProps } from './types'
import './styles/css'

export default defineComponent({
  name: 'ProList',
  props: proListProps,
  emits: ['loadData', 'update:page', 'update:pageSize', 'pageChange', 'pageSizeChange'],
  setup(props, { emit, expose, slots }) {
    // useMessage 依赖 NaiveProvider，缺失时降级为仅控制台输出
    let message: ReturnType<typeof useMessage> | null = null
    try {
      message = useMessage()
    }
    catch {
      message = null
    }
    const themeVars = useThemeVars()

    interface PaginationState {
      current: number
      pageSize: number
      itemCount?: number
    }

    const innerData = ref<any[]>(props.data ?? [])
    const innerLoading = ref(false)
    const requestLoading = ref(false)
    const paginationState = ref<PaginationState>({ current: 1, pageSize: 10 })

    watch(
      () => props.data,
      (data) => {
        if (!props.request) innerData.value = data ?? []
      },
      { deep: true },
    )

    watch(
      () => props.pagination,
      (pagination) => {
        if (!pagination || typeof pagination !== 'object') return
        const base = pagination as Record<string, any>
        if (typeof base.page === 'number') paginationState.value.current = base.page
        if (typeof base.pageSize === 'number') paginationState.value.pageSize = base.pageSize
        if (typeof base.itemCount === 'number') paginationState.value.itemCount = base.itemCount
      },
      { deep: true, immediate: true },
    )

    const effectiveLoading = computed(() => props.loading || innerLoading.value || requestLoading.value)

    const effectivePagination = computed(() => {
      if (props.pagination === false) return false
      const base = props.pagination && typeof props.pagination === 'object'
        ? props.pagination as Record<string, any>
        : {}
      const merged: Record<string, any> = {
        ...base,
        page: paginationState.value.current,
        pageSize: paginationState.value.pageSize,
      }
      const itemCount = paginationState.value.itemCount
        ?? base.itemCount
        ?? (props.request ? undefined : innerData.value.length)
      if (typeof itemCount === 'number') merged.itemCount = itemCount
      return merged
    })

    /** 实际展示数据：request 模式直接展示请求结果，本地模式按分页切片 */
    const pageData = computed(() => {
      if (props.request || props.pagination === false) return innerData.value
      const { current, pageSize } = paginationState.value
      const start = (current - 1) * pageSize
      return innerData.value.slice(start, start + pageSize)
    })

    let requestSeq = 0

    async function runRequest(options: { resetPage?: boolean } = {}) {
      if (!props.request) return
      if (options.resetPage) paginationState.value.current = 1

      const seq = ++requestSeq
      requestLoading.value = true
      try {
        const result = await props.request({
          ...(props.params || {}),
          current: paginationState.value.current,
          pageSize: paginationState.value.pageSize,
        })
        // 丢弃过期响应，避免快速翻页时旧数据覆盖新数据
        if (seq !== requestSeq) return

        innerData.value = Array.isArray(result?.data) ? result.data : []
        if (typeof result?.total === 'number') {
          paginationState.value.itemCount = result.total
        }
      }
      catch (error) {
        if (seq === requestSeq) {
          console.error('Request failed:', error)
          message?.error('加载失败，请重试')
        }
      }
      finally {
        if (seq === requestSeq) requestLoading.value = false
      }
    }

    onMounted(() => {
      if (props.request) runRequest()
    })

    watch(
      () => props.params,
      () => {
        if (props.request) runRequest({ resetPage: true })
      },
      { deep: true },
    )

    /** 非 request 模式交给父组件加载，request 模式内部请求 */
    function emitLoad() {
      if (props.request) runRequest()
      else emit('loadData', paginationState.value.current)
    }

    function handlePageChange(page: number) {
      if (page === paginationState.value.current) return
      paginationState.value.current = page
      emit('update:page', page)
      emit('pageChange', page)
      emitLoad()
    }

    function handlePageSizeChange(pageSize: number) {
      paginationState.value.pageSize = pageSize
      paginationState.value.current = 1
      emit('update:pageSize', pageSize)
      emit('pageSizeChange', pageSize)
      emitLoad()
    }

    function getRowKey(item: any, index: number) {
      if (typeof props.rowKey === 'function') return props.rowKey(item) ?? index
      return item?.[props.rowKey] ?? index
    }

    function renderItemContent(item: any, index: number) {
      if (slots.item) return slots.item({ item, index })
      if (props.renderItem) return props.renderItem(item, index)
      if (item === null || item === undefined) return null
      if (typeof item !== 'object') return String(item)
      return item.title ?? item.name ?? item.label ?? null
    }

    function reload() {
      return props.request ? runRequest() : emitLoad()
    }

    function setData(data: any[]) {
      innerData.value = Array.isArray(data) ? data : []
    }

    function setLoading(loading: boolean) {
      innerLoading.value = !!loading
    }

    function setPagination(pagination: Record<string, any>) {
      paginationState.value = {
        current: pagination.page ?? pagination.current ?? paginationState.value.current,
        pageSize: pagination.pageSize ?? paginationState.value.pageSize,
        itemCount: pagination.itemCount ?? paginationState.value.itemCount,
      }
      if (props.request) runRequest()
    }

    expose({ reload, setData, setPagination, setLoading })

    return () => (
      <div
        class="bm-pro-list"
        style={{
          '--bm-list-border-color': themeVars.value.borderColor,
          '--bm-list-hover-color': themeVars.value.hoverColor,
          '--bm-list-title-color': themeVars.value.textColor1,
          '--bm-list-empty-color': themeVars.value.textColor3,
        }}
      >
        {(props.title || slots.header || slots.extra) && (
          <div class="bm-pro-list__header">
            <div class="bm-pro-list__title">{slots.header ? slots.header() : props.title}</div>
            {slots.extra && <div class="bm-pro-list__extra">{slots.extra()}</div>}
          </div>
        )}
        <NSpin show={effectiveLoading.value}>
          <div class="bm-pro-list__content">
            {pageData.value.length > 0
              ? (
                  <ul class={['bm-pro-list__items', { 'is-bordered': props.bordered, 'is-split': props.split }]}>
                    {pageData.value.map((item, index) => (
                      <li
                        key={getRowKey(item, index)}
                        class={['bm-pro-list__item', { 'is-hoverable': props.hoverable }]}
                      >
                        {renderItemContent(item, index)}
                      </li>
                    ))}
                  </ul>
                )
              : (
                  <div class={['bm-pro-list__empty', { 'is-bordered': props.bordered }]}>
                    {!effectiveLoading.value
                      && (slots.empty ? slots.empty() : <NEmpty description={props.emptyText} />)}
                  </div>
                )}
          </div>
        </NSpin>
        {effectivePagination.value && (
          <div class="bm-pro-list__footer">
            <NPagination
              {...effectivePagination.value}
              onUpdate:page={handlePageChange}
              onUpdate:pageSize={handlePageSizeChange}
            />
          </div>
        )}
      </div>
    )
  },
})
