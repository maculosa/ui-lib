import { computed, defineComponent, type PropType } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'

export const TablePagination = defineComponent({
  name: 'ProTableV2Pagination',
  props: {
    /** 当前页 */
    page: { type: Number, required: true },
    /** 每页条数 */
    pageSize: { type: Number, required: true },
    /** 总条数 */
    total: { type: Number, default: 0 },
    /** 可选每页条数 */
    pageSizes: { type: Array as PropType<number[]>, default: () => [10, 20, 50, 100] },
    /** 是否显示每页条数选择 */
    showSizePicker: { type: Boolean, default: true },
  },
  emits: {
    'update:page': (_page: number) => true,
    'update:pageSize': (_pageSize: number) => true,
  },
  setup(props, { emit }) {
    const pageCount = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

    /** 生成最多 7 个页码，超出时使用省略号 */
    const pageItems = computed<(number | 'ellipsis')[]>(() => {
      const total = pageCount.value
      if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)
      const pages = new Set([1, total, props.page - 1, props.page, props.page + 1])
      const sorted = [...pages].filter(page => page >= 1 && page <= total).sort((a, b) => a - b)
      const items: (number | 'ellipsis')[] = []
      sorted.forEach((page, index) => {
        if (index > 0 && page - sorted[index - 1] > 1) items.push('ellipsis')
        items.push(page)
      })
      return items
    })

    return () => (
      <div class="bm:flex bm:flex-wrap bm:items-center bm:justify-between bm:gap-3 bm:px-1 bm:py-2 bm:text-sm bm:text-muted-foreground">
        <span>共 {props.total} 条</span>
        <div class="bm:flex bm:flex-wrap bm:items-center bm:gap-2">
          {props.showSizePicker && (
            <select
              class="bm:h-8 bm:rounded-md bm:border bm:border-border bm:bg-background bm:px-2 bm:text-foreground"
              aria-label="每页条数"
              value={props.pageSize}
              onChange={event => emit('update:pageSize', Number((event.currentTarget as HTMLSelectElement).value))}
            >
              {props.pageSizes.map(size => <option value={size}>{size} 条/页</option>)}
            </select>
          )}
          <button
            type="button"
            class="bm:inline-flex bm:size-8 bm:items-center bm:justify-center bm:rounded-md bm:border bm:border-border disabled:bm:opacity-40"
            aria-label="上一页"
            disabled={props.page <= 1}
            onClick={() => emit('update:page', props.page - 1)}
          >
            <ChevronLeft />
          </button>
          {pageItems.value.map((item, index) => item === 'ellipsis' ? (
            <span key={`ellipsis-${index}`} class="bm:px-1">...</span>
          ) : (
            <button
              type="button"
              key={item}
              class={`bm:size-8 bm:rounded-md bm:border ${item === props.page ? 'bm:border-primary bm:bg-primary bm:text-primary-foreground' : 'bm:border-border bm:bg-background hover:bm:bg-accent'}`}
              aria-label={`第 ${item} 页`}
              aria-current={item === props.page ? 'page' : undefined}
              onClick={() => emit('update:page', item)}
            >
              {item}
            </button>
          ))}
          <button
            type="button"
            class="bm:inline-flex bm:size-8 bm:items-center bm:justify-center bm:rounded-md bm:border bm:border-border disabled:bm:opacity-40"
            aria-label="下一页"
            disabled={props.page >= pageCount.value}
            onClick={() => emit('update:page', props.page + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    )
  },
})
