import { NButton, NEmpty, NInput, NSpin, NTree, useThemeVars } from 'naive-ui'
import type { TreeInst, TreeOption } from 'naive-ui'
import type { VNodeChild } from 'vue'
import { computed, defineComponent, ref, watch } from 'vue'
import { proTreeProps } from './types'
import type { ProTreeFilter, ProTreeInstance, ProTreeKey, ProTreeNodeInfo } from './types'
import './styles/css'

export default defineComponent({
  name: 'ProTree',
  inheritAttrs: false,
  props: proTreeProps,
  emits: ['update:expandedKeys'],
  setup(props, { attrs, emit, expose, slots }) {
    const themeVars = useThemeVars()
    const treeRef = ref<TreeInst | null>(null)
    const searchPattern = ref('')
    let expandedTouched = false
    let preSearchExpanded: ProTreeKey[] | null = null

    const mergedPattern = computed(() => searchPattern.value || props.pattern || '')

    function collectKeys(nodes: TreeOption[] = []): ProTreeKey[] {
      const keys: ProTreeKey[] = []
      const walk = (list: TreeOption[]) => {
        list.forEach((node) => {
          const key = node?.[props.keyField] as ProTreeKey | undefined
          if (key !== undefined && key !== null) keys.push(key)
          const children = node?.[props.childrenField]
          if (Array.isArray(children) && children.length) walk(children as TreeOption[])
        })
      }
      walk(nodes)
      return keys
    }

    const innerExpandedKeys = ref<ProTreeKey[]>(
      props.expandedKeys
        ? [...props.expandedKeys]
        : props.defaultExpandAll
          ? collectKeys(props.data)
          : [...(props.defaultExpandedKeys ?? [])],
    )

    watch(
      () => props.expandedKeys,
      (keys) => {
        if (keys) innerExpandedKeys.value = [...keys]
      },
      { deep: true },
    )

    watch(
      () => props.data,
      (data) => {
        // 只在纯非受控且用户未操作过展开状态时，为异步就绪的数据补一次全展开
        if (props.expandedKeys === undefined && props.defaultExpandAll && !expandedTouched) {
          innerExpandedKeys.value = collectKeys(data)
        }
      },
      { deep: true },
    )

    // 搜索期间临时展开命中节点，清空搜索后恢复搜索前的展开状态
    watch(searchPattern, (value, oldValue) => {
      if (value && !oldValue) {
        preSearchExpanded = [...innerExpandedKeys.value]
      }
      else if (!value && oldValue && preSearchExpanded) {
        innerExpandedKeys.value = [...preSearchExpanded]
        emit('update:expandedKeys', [...preSearchExpanded])
        preSearchExpanded = null
      }
    })

    const defaultFilter: ProTreeFilter = (pattern, option) => {
      const label = String(option?.[props.labelField] ?? '')
      return label.toLowerCase().includes(pattern.trim().toLowerCase())
    }
    const filterFn = computed(() => props.filter ?? defaultFilter)

    // naive-ui 默认只高亮不隐藏未命中节点；ProTree 默认按搜索过滤，可显式传 show-irrelevant-nodes 恢复高亮模式
    const showIrrelevantNodes = computed(() => {
      const value = attrs.showIrrelevantNodes ?? attrs['show-irrelevant-nodes']
      return typeof value === 'boolean' ? value : false
    })

    function handleUpdateExpandedKeys(
      keys: ProTreeKey[],
      _options: Array<TreeOption | null>,
      meta?: { action?: 'expand' | 'collapse' | 'filter' },
    ) {
      innerExpandedKeys.value = [...keys]
      if (meta?.action === 'filter') return
      expandedTouched = true
      emit('update:expandedKeys', [...keys])
    }

    function expandAll() {
      expandedTouched = true
      const keys = collectKeys(props.data)
      innerExpandedKeys.value = keys
      emit('update:expandedKeys', [...keys])
    }

    function collapseAll() {
      expandedTouched = true
      innerExpandedKeys.value = []
      emit('update:expandedKeys', [])
    }

    const treeLabelRenderer = computed(() => {
      const render = attrs.renderLabel ?? attrs['render-label']
      return typeof render === 'function'
        ? render as (info: ProTreeNodeInfo) => VNodeChild
        : undefined
    })

    const hasNodeActions = computed(() => Boolean(slots['node-actions'] || props.nodeActions))

    function renderTreeLabel(info: ProTreeNodeInfo) {
      const base = slots.default
        ? slots.default(info)
        : treeLabelRenderer.value
          ? treeLabelRenderer.value(info)
          : (info.option?.[props.labelField] ?? '') as VNodeChild

      if (!hasNodeActions.value) return base

      const actions = slots['node-actions']
        ? slots['node-actions'](info)
        : props.nodeActions?.(info.option, info)

      return (
        <span class="bm-pro-tree__node">
          <span class="bm-pro-tree__node-label">{base}</span>
          <span class="bm-pro-tree__node-actions">{actions}</span>
        </span>
      )
    }

    const forwardedAttrs = computed(() => {
      const {
        class: _class,
        style: _style,
        renderLabel: _renderLabel,
        'render-label': _renderLabelKebab,
        ...rest
      } = attrs
      return rest
    })

    const themeStyle = computed<Record<string, string>>(() => ({
      '--bm-tree-border-color': themeVars.value.borderColor,
      '--bm-tree-title-color': themeVars.value.textColor1,
      '--bm-tree-empty-color': themeVars.value.textColor3,
      '--bm-tree-action-color': themeVars.value.textColor3,
    }))

    expose({
      expandAll,
      collapseAll,
      search(keyword: string) {
        searchPattern.value = keyword ?? ''
      },
      clearSearch() {
        searchPattern.value = ''
      },
      getExpandedKeys: () => [...innerExpandedKeys.value],
      getPattern: () => mergedPattern.value,
      scrollTo: (...args: Parameters<TreeInst['scrollTo']>) => treeRef.value?.scrollTo(...args),
      getCheckedData: () => treeRef.value?.getCheckedData() ?? { keys: [], options: [] },
      getIndeterminateData: () => treeRef.value?.getIndeterminateData() ?? { keys: [], options: [] },
    } as ProTreeInstance)

    return () => {
      const showToolbar = props.searchable || props.showToolbar || Boolean(slots.toolbar)
      const renderLabelProp = slots.default || hasNodeActions.value || treeLabelRenderer.value
        ? renderTreeLabel
        : undefined

      return (
        <div
          class={['bm-pro-tree', { 'is-bordered': props.bordered }, attrs.class]}
          style={[themeStyle.value, attrs.style as any]}
        >
          {(props.title || slots.header || slots.extra) && (
            <div class="bm-pro-tree__header">
              <div class="bm-pro-tree__title">{slots.header ? slots.header() : props.title}</div>
              {slots.extra && <div class="bm-pro-tree__extra">{slots.extra()}</div>}
            </div>
          )}
          {showToolbar && (
            <div class="bm-pro-tree__toolbar">
              {props.searchable && (
                <NInput
                  class="bm-pro-tree__search"
                  size="small"
                  clearable
                  value={searchPattern.value}
                  placeholder={props.searchPlaceholder}
                  onUpdate:value={value => (searchPattern.value = value ?? '')}
                />
              )}
              {(slots.toolbar || props.showToolbar) && (
                <div class="bm-pro-tree__actions">
                  {slots.toolbar
                    ? slots.toolbar()
                    : (
                        <>
                          <NButton size="small" quaternary disabled={!props.data.length} onClick={expandAll}>
                            展开全部
                          </NButton>
                          <NButton size="small" quaternary disabled={!props.data.length} onClick={collapseAll}>
                            折叠全部
                          </NButton>
                        </>
                      )}
                </div>
              )}
            </div>
          )}
          <NSpin show={props.loading}>
            <div class="bm-pro-tree__body">
              <NTree
                ref={treeRef}
                {...forwardedAttrs.value}
                data={props.data}
                keyField={props.keyField}
                labelField={props.labelField}
                childrenField={props.childrenField}
                pattern={mergedPattern.value}
                filter={filterFn.value}
                showIrrelevantNodes={showIrrelevantNodes.value}
                expandedKeys={innerExpandedKeys.value}
                renderLabel={renderLabelProp}
                onUpdate:expandedKeys={handleUpdateExpandedKeys}
              >
                {{
                  empty: () => {
                    if (props.loading) return null
                    return slots.empty
                      ? slots.empty()
                      : <NEmpty size="small" description={props.emptyText} />
                  },
                }}
              </NTree>
            </div>
          </NSpin>
        </div>
      )
    }
  },
})
