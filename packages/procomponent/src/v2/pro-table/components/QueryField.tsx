import { defineComponent, type PropType } from 'vue'
import type { ProTableColumn, ProTableOption } from '../types'

/** 查询字段公共控件样式 */
const CONTROL_CLASS = 'bm:flex bm:h-9 bm:w-full bm:rounded-md bm:border bm:border-input bm:bg-background bm:px-3 bm:py-1 bm:text-sm bm:text-foreground bm:shadow-xs bm:outline-none placeholder:bm:text-muted-foreground focus-visible:bm:border-ring focus-visible:bm:ring-[3px] focus-visible:bm:ring-ring/40 disabled:bm:cursor-not-allowed disabled:bm:opacity-50'

/** 扁平化级联选项，保留完整路径作为值 */
interface FlatOption {
  /** 完整值路径 */
  path: (string | number | boolean)[]
  /** 展示标签 */
  label: string
  /** 是否禁用 */
  disabled?: boolean
}

/**
 * 将树形选项展开为叶子选项。
 * @param options 树形选项
 * @param parentPath 父级值路径
 * @param parentLabels 父级标签
 * @returns 扁平化后的选项
 */
function flattenOptions(
  options: ProTableOption[] = [],
  parentPath: FlatOption['path'] = [],
  parentLabels: string[] = [],
): FlatOption[] {
  return options.flatMap(option => {
    const path = [...parentPath, option.value]
    const labels = [...parentLabels, option.label]
    if (option.children?.length) return flattenOptions(option.children, path, labels)
    return [{ path, label: labels.join(' / '), disabled: option.disabled }]
  })
}

/**
 * 根据原始值查找 select 选项，保持 number/boolean 类型。
 * @param options 选项列表
 * @param rawValue 控件字符串值
 * @returns 原选项值；未命中时返回字符串
 */
function restoreOptionValue(options: ProTableOption[], rawValue: string): unknown {
  return options.find(option => String(option.value) === rawValue)?.value ?? rawValue
}

export const QueryField = defineComponent({
  name: 'ProTableV2QueryField',
  props: {
    /** 字段声明 */
    column: { type: Object as PropType<ProTableColumn>, required: true },
    /** 当前字段值 */
    value: { type: null as unknown as PropType<unknown>, default: '' },
    /** 完整查询模型，供自定义字段使用 */
    model: { type: Object as PropType<Record<string, unknown>>, required: true },
    /** 远程加载后的选项 */
    options: { type: Array as PropType<ProTableOption[]>, default: () => [] },
    /** 是否禁用 */
    disabled: { type: Boolean, default: false },
  },
  emits: {
    'update:value': (_value: unknown) => true,
  },
  setup(props, { emit }) {
    /**
     * 更新字段值。
     * @param value 新值
     */
    function setValue(value: unknown): void {
      emit('update:value', value)
    }

    /**
     * 读取原生输入事件的值。
     * @param event 输入事件
     * @returns 输入框字符串
     */
    function readInput(event: Event): string {
      return (event.currentTarget as HTMLInputElement).value
    }

    /**
     * 渲染普通 select 或级联 select。
     * @param options 当前可用选项
     * @param cascader 是否为级联模式
     * @returns select VNode
     */
    function renderSelect(options: ProTableOption[], cascader = false) {
      if (cascader) {
        const flatOptions = flattenOptions(options)
        const currentPath = Array.isArray(props.value) ? props.value : []
        const currentValue = JSON.stringify(currentPath)
        return (
          <select
            class={CONTROL_CLASS}
            disabled={props.disabled || props.column.disabled}
            value={currentValue}
            onChange={event => {
              const raw = (event.currentTarget as HTMLSelectElement).value
              if (!raw) setValue(null)
              else {
                try {
                  setValue(JSON.parse(raw))
                } catch {
                  setValue(raw)
                }
              }
            }}
          >
            <option value="">{props.column.placeholder ?? '请选择'}</option>
            {flatOptions.map(option => (
              <option value={JSON.stringify(option.path)} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
        )
      }

      const currentValue = props.value === null || props.value === undefined ? '' : String(props.value)
      return (
        <select
          class={CONTROL_CLASS}
          disabled={props.disabled || props.column.disabled}
          value={currentValue}
          onChange={event => setValue(restoreOptionValue(options, (event.currentTarget as HTMLSelectElement).value))}
        >
          <option value="">{props.column.placeholder ?? '请选择'}</option>
          {options.map(option => (
            <option value={String(option.value)} disabled={option.disabled}>{option.label}</option>
          ))}
        </select>
      )
    }

    /** 渲染日期或日期范围控件 */
    function renderDate() {
      const valueType = props.column.valueType
      const isRange = ['dateRange', 'daterange', 'datetimerange', 'monthrange'].includes(String(valueType))
      const inputType = valueType === 'datetime' || valueType === 'datetimerange'
        ? 'datetime-local'
        : valueType === 'month' || valueType === 'monthrange'
          ? 'month'
          : valueType === 'time' ? 'time' : 'date'
      if (!isRange) {
        return (
          <input
            class={CONTROL_CLASS}
            type={inputType}
            value={String(props.value ?? '')}
            disabled={props.disabled || props.column.disabled}
            onInput={event => setValue(readInput(event) || null)}
          />
        )
      }
      const values = Array.isArray(props.value) ? props.value : [null, null]
      return (
        <div class="bm:grid bm:grid-cols-2 bm:gap-2">
          {[0, 1].map(index => (
            <input
              class={CONTROL_CLASS}
              type={inputType === 'datetime-local' ? 'datetime-local' : 'date'}
              aria-label={index === 0 ? '开始日期' : '结束日期'}
              value={String(values[index] ?? '')}
              disabled={props.disabled || props.column.disabled}
              onInput={event => {
                const next = [...values]
                next[index] = readInput(event) || null
                setValue(next)
              }}
            />
          ))}
        </div>
      )
    }

    /** 渲染单选、多选或开关 */
    function renderOptionGroup() {
      const valueType = props.column.valueType
      if (valueType === 'switch') {
        return (
          <label class="bm:flex bm:h-9 bm:items-center bm:gap-2">
            <input
              type="checkbox"
              class="bm:size-4 bm:accent-[var(--bm-primary)]"
              checked={Boolean(props.value)}
              onChange={event => setValue((event.currentTarget as HTMLInputElement).checked)}
            />
            <span class="bm:text-sm">{props.column.placeholder ?? '启用'}</span>
          </label>
        )
      }
      const multiple = valueType === 'checkbox' || valueType === 'checkboxGroup'
      const selected: unknown[] = Array.isArray(props.value) ? props.value : []
      return (
        <div class="bm:flex bm:min-h-9 bm:flex-wrap bm:items-center bm:gap-3">
          {props.options.map(option => {
            const checked = multiple
              ? selected.includes(option.value)
              : props.value === option.value
            return (
              <label class="bm:flex bm:items-center bm:gap-1.5 bm:text-sm">
                <input
                  type={multiple ? 'checkbox' : 'radio'}
                  name={`query-${String(props.column.key)}`}
                  class="bm:size-4 bm:accent-[var(--bm-primary)]"
                  checked={checked}
                  disabled={option.disabled || props.column.disabled}
                  onChange={() => {
                    if (!multiple) {
                      setValue(option.value)
                      return
                    }
                    setValue(checked
                      ? selected.filter(item => item !== option.value)
                      : [...selected, option.value])
                  }}
                />
                {option.label}
              </label>
            )
          })}
        </div>
      )
    }

    return () => {
      const column = props.column
      if (column.valueType === 'custom' && typeof column.formRender === 'function') {
        return column.formRender(String(column.key), props.model, column.formItemProps)
      }
      if (typeof column.searchRender === 'function') {
        return column.searchRender({
          column,
          value: props.value,
          model: props.model,
          setValue,
        })
      }
      if (column.formRender && column.valueType === 'custom') return null

      switch (column.valueType) {
        case 'select':
          return renderSelect(props.options)
        case 'cascader':
        case 'treeSelect':
          return renderSelect(props.options, true)
        case 'radio':
        case 'checkbox':
        case 'checkboxGroup':
        case 'switch':
          return renderOptionGroup()
        case 'date':
        case 'datetime':
        case 'dateRange':
        case 'daterange':
        case 'datetimerange':
        case 'month':
        case 'monthrange':
        case 'time':
          return renderDate()
        case 'digit':
        case 'number':
          return (
            <input
              class={CONTROL_CLASS}
              type="number"
              value={props.value === null || props.value === undefined ? '' : String(props.value)}
              placeholder={column.placeholder ?? `请输入${column.title ?? ''}`}
              disabled={props.disabled || column.disabled}
              onInput={event => {
                const raw = readInput(event)
                setValue(raw === '' ? null : Number(raw))
              }}
            />
          )
        case 'textarea':
          return (
            <textarea
              class={`${CONTROL_CLASS} bm:h-auto bm:min-h-9 bm:py-2`}
              value={String(props.value ?? '')}
              placeholder={column.placeholder ?? `请输入${column.title ?? ''}`}
              onInput={event => setValue(readInput(event))}
            />
          )
        default:
          return (
            <input
              class={CONTROL_CLASS}
              type="text"
              value={String(props.value ?? '')}
              placeholder={column.placeholder ?? `请输入${typeof column.title === 'string' ? column.title : ''}`}
              disabled={props.disabled || column.disabled}
              onInput={event => setValue(readInput(event))}
              onKeydown={event => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  const form = (event.currentTarget as HTMLElement).closest('form')
                  form?.requestSubmit()
                }
              }}
            />
          )
      }
    }
  },
})
