import { defineComponent, ref, type PropType } from 'vue'
import { ChevronDown, ChevronUp, Pin, RotateCcw, Settings2 } from '@lucide/vue'
import type { ColumnSettingState, ProTableColumn } from '../types'
import { getColumnKey, isIndexColumn, isSelectionColumn } from '../utils/columns'
import { closePopoverOnEscape } from '../utils/accessibility'

export const ColumnSettingsPanel = defineComponent({
  name: 'ProTableV2ColumnSettingsPanel',
  props: {
    /** 全部列 */
    columns: { type: Array as PropType<ProTableColumn[]>, required: true },
    /** 当前状态 */
    state: { type: Object as PropType<ColumnSettingState | null>, default: null },
    /** 声明顺序快照 */
    declaredOrder: { type: Array as PropType<string[]>, required: true },
  },
  emits: {
    apply: (_state: ColumnSettingState | null) => true,
  },
  setup(props, { emit }) {
    const open = ref(false)
    const trigger = ref<HTMLButtonElement | null>(null)

    /**
     * 获取列在设置面板中的可读名称。
     * @param column 列声明
     * @param key 稳定列 key
     * @returns 标题或特殊列中文名
     */
    function columnLabel(column: ProTableColumn, key: string): string {
      if (typeof column.title === 'string') return column.title
      if (isSelectionColumn(column)) return '选择'
      if (isIndexColumn(column)) return '序号'
      return key
    }

    /**
     * 获取当前面板顺序；未保存状态时使用声明顺序。
     * @returns 列 key 数组
     */
    function currentOrder(): string[] {
      const order = props.state?.order?.length
        ? props.state.order.map(String)
        : props.declaredOrder.map(String)
      // 外部传入部分顺序时，未列出的已知列仍应出现在面板中，不能永久失去入口
      const missing = props.declaredOrder.map(String).filter(key => !order.includes(key))
      return [...order, ...missing]
    }

    /**
     * 获取隐藏集合。
     * @returns 隐藏 key 集合
     */
    function hiddenSet(): Set<string> {
      return new Set(props.state?.hidden ?? [])
    }

    /**
     * 生成并提交下一份状态。
     * @param order 新顺序
     * @param hidden 新隐藏列表
     * @param fixed 新固定映射
     */
    function commit(
      order: string[],
      hidden: string[],
      fixed: Record<string, 'left' | 'right' | null>,
    ): void {
      emit('apply', {
        order,
        hidden,
        fixed,
        declaredOrder: props.declaredOrder,
      })
    }

    /**
     * 切换列显隐。
     * @param key 列 key
     * @param visible 是否显示
     */
    function toggleVisible(key: string, visible: boolean): void {
      const hidden = hiddenSet()
      if (visible) hidden.delete(key)
      else hidden.add(key)
      commit(currentOrder(), [...hidden], { ...props.state?.fixed })
    }

    /**
     * 上移或下移列。
     * @param index 当前位置
     * @param direction 移动方向
     */
    function move(index: number, direction: -1 | 1): void {
      const order = currentOrder()
      const target = index + direction
      if (target < 0 || target >= order.length) return
      ;[order[index], order[target]] = [order[target], order[index]]
      commit(order, [...hiddenSet()], { ...props.state?.fixed })
    }

    /**
     * 循环切换固定状态：不固定 → 左固定 → 右固定。
     * @param key 列 key
     * @param current 当前固定位置
     */
    function cycleFixed(key: string, current?: 'left' | 'right' | null): void {
      const next = current === 'left' ? 'right' : current === 'right' ? null : 'left'
      commit(currentOrder(), [...hiddenSet()], { ...props.state?.fixed, [key]: next })
    }

    return () => (
      <div class="bm:relative">
        <button
          ref={trigger}
          type="button"
          class="bm:inline-flex bm:size-9 bm:items-center bm:justify-center bm:rounded-md bm:border bm:border-border bm:bg-background bm:text-muted-foreground hover:bm:bg-accent hover:bm:text-accent-foreground focus-visible:bm:outline-none focus-visible:bm:ring-[3px] focus-visible:bm:ring-ring/40"
          aria-label="列设置"
          aria-expanded={open.value}
          onKeydown={(event: KeyboardEvent) => closePopoverOnEscape(event, trigger.value, () => { open.value = false })}
          onClick={() => { open.value = !open.value }}
        >
          <Settings2 />
        </button>
        {open.value && (
          <>
            <div class="bm:fixed bm:inset-0 bm:z-40" onClick={() => { open.value = false }} />
            <div
              class="bm:absolute bm:right-0 bm:top-11 bm:z-50 bm:w-80 bm:rounded-lg bm:border bm:border-border bm:bg-popover bm:p-3 bm:text-popover-foreground bm:shadow-lg"
              onKeydown={(event: KeyboardEvent) => closePopoverOnEscape(event, trigger.value, () => { open.value = false })}
            >
              <div class="bm:mb-3 bm:flex bm:items-center bm:justify-between">
                <span class="bm:text-sm bm:font-medium">列设置</span>
                <button
                  type="button"
                  aria-label="重置列设置和列宽"
                  class="bm:inline-flex bm:items-center bm:gap-1 bm:rounded bm:px-2 bm:py-1 bm:text-xs bm:text-muted-foreground hover:bm:bg-accent"
                  onClick={() => emit('apply', null)}
                >
                  <RotateCcw /> 重置
                </button>
              </div>
              <div class="bm:flex bm:max-h-96 bm:flex-col bm:gap-1 bm:overflow-y-auto">
                {currentOrder().map((key, index) => {
                  const columnIndex = props.columns.findIndex((item, itemIndex) => (
                    getColumnKey(item, itemIndex) === key
                  ))
                  const column = props.columns[columnIndex]
                  if (!column) return null
                  const hidden = hiddenSet().has(key)
                  const fixed = props.state?.fixed?.[key]
                    ?? (column.fixed === true ? 'left' : column.fixed === 'right' ? 'right' : null)
                  return (
                    <div class="bm:flex bm:items-center bm:gap-2 bm:rounded-md bm:px-2 bm:py-1.5 hover:bm:bg-accent/60">
                      <input
                        type="checkbox"
                        class="bm:size-4 bm:accent-[var(--bm-primary)]"
                        checked={!hidden}
                        aria-label={`显示${columnLabel(column, key)}`}
                        onChange={event => toggleVisible(key, (event.currentTarget as HTMLInputElement).checked)}
                      />
                      <span class="bm:min-w-0 bm:flex-1 bm:truncate bm:text-sm">
                        {columnLabel(column, key)}
                      </span>
                      <button
                        type="button"
                        class="bm:rounded bm:p-1 bm:text-muted-foreground hover:bm:bg-background"
                        aria-label={`上移${key}`}
                        onClick={() => move(index, -1)}
                      >
                        <ChevronUp />
                      </button>
                      <button
                        type="button"
                        class="bm:rounded bm:p-1 bm:text-muted-foreground hover:bm:bg-background"
                        aria-label={`下移${key}`}
                        onClick={() => move(index, 1)}
                      >
                        <ChevronDown />
                      </button>
                      <button
                        type="button"
                        class={`bm:rounded bm:p-1 hover:bm:bg-background ${fixed ? 'bm:text-primary' : 'bm:text-muted-foreground'}`}
                        aria-label={`切换${key}固定位置`}
                        title={fixed ? `${fixed} 固定` : '未固定'}
                        onClick={() => cycleFixed(key, fixed)}
                      >
                        <Pin />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}
      </div>
    )
  },
})
