import { flushPromises, mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { NTag } from 'naive-ui'
import ProTree from '../src/components/ProTree/src'

const treeData = [
  {
    key: 'frontend',
    label: '前端',
    children: [
      { key: 'vue', label: 'Vue' },
      { key: 'react', label: 'React' },
    ],
  },
  {
    key: 'backend',
    label: '后端',
    children: [{ key: 'node', label: 'Node.js' }],
  },
]

function mountTree(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  return mount(ProTree as any, {
    props: { data: treeData, ...props },
    slots,
  })
}

afterEach(() => {
  document.body.replaceChildren()
})

describe('ProTree', () => {
  it('renders root classes, title and expanded nodes', () => {
    const wrapper = mountTree({
      title: '技术栈',
      bordered: true,
      defaultExpandedKeys: ['frontend'],
    })

    expect(wrapper.classes()).toContain('bm-pro-tree')
    expect(wrapper.classes()).toContain('is-bordered')
    expect(wrapper.find('.bm-pro-tree__title').text()).toBe('技术栈')
    expect(wrapper.text()).toContain('前端')
    expect(wrapper.text()).toContain('Vue')
    expect(wrapper.text()).not.toContain('Node.js')
  })

  it('expands and collapses all nodes through the instance API', async () => {
    const wrapper = mountTree()
    const vm = wrapper.vm as any

    vm.expandAll()
    await nextTick()
    expect(vm.getExpandedKeys()).toEqual(['frontend', 'vue', 'react', 'backend', 'node'])
    expect(wrapper.emitted('update:expandedKeys')?.at(-1)?.[0]).toEqual([
      'frontend',
      'vue',
      'react',
      'backend',
      'node',
    ])

    vm.collapseAll()
    await nextTick()
    expect(vm.getExpandedKeys()).toEqual([])
    expect(wrapper.emitted('update:expandedKeys')?.at(-1)?.[0]).toEqual([])
  })

  it('expands all nodes once data is ready when defaultExpandAll is set', async () => {
    const wrapper = mountTree({ data: [], defaultExpandAll: true })
    expect((wrapper.vm as any).getExpandedKeys()).toEqual([])

    await wrapper.setProps({ data: treeData })
    await nextTick()
    expect((wrapper.vm as any).getExpandedKeys()).toEqual([
      'frontend',
      'vue',
      'react',
      'backend',
      'node',
    ])
  })

  it('filters nodes by the search keyword and restores expansion after clearing', async () => {
    const wrapper = mountTree({ searchable: true, defaultExpandedKeys: ['backend'] })
    const vm = wrapper.vm as any

    vm.search('vue')
    await nextTick()
    await flushPromises()
    expect(vm.getPattern()).toBe('vue')
    expect(wrapper.text()).toContain('Vue')
    expect(wrapper.text()).not.toContain('React')

    vm.clearSearch()
    await nextTick()
    await flushPromises()
    expect(vm.getPattern()).toBe('')
    expect(vm.getExpandedKeys()).toEqual(['backend'])
    expect(wrapper.text()).toContain('React')
  })

  it('supports custom key / label / children fields', () => {
    const wrapper = mountTree({
      data: [
        {
          id: 'a',
          title: '分组 A',
          nodes: [{ id: 'a-1', title: '子节点 A-1' }],
        },
      ],
      keyField: 'id',
      labelField: 'title',
      childrenField: 'nodes',
      defaultExpandedKeys: ['a'],
    })

    expect(wrapper.text()).toContain('分组 A')
    expect(wrapper.text()).toContain('子节点 A-1')
  })

  it('renders node actions via prop or slot', async () => {
    const wrapper = mountTree({
      defaultExpandAll: true,
      nodeActions: (option: any) => h(NTag, { size: 'small' }, () => `操作 ${option.label}`),
    })
    await nextTick()

    const actions = wrapper.findAll('.bm-pro-tree__node-actions')
    expect(actions.length).toBeGreaterThan(0)
    expect(wrapper.text()).toContain('操作 前端')
  })

  it('shows emptyText when data is empty', async () => {
    const wrapper = mountTree({ data: [], emptyText: '没有节点' })
    await nextTick()
    expect(wrapper.text()).toContain('没有节点')
  })

  it('renders toolbar controls when showToolbar is enabled', async () => {
    const wrapper = mountTree({ showToolbar: true })
    const buttons = wrapper.findAll('button')
    expect(buttons.map(button => button.text())).toEqual(['展开全部', '折叠全部'])

    await buttons[0].trigger('click')
    await nextTick()
    expect((wrapper.vm as any).getExpandedKeys()).toHaveLength(5)

    await buttons[1].trigger('click')
    await nextTick()
    expect((wrapper.vm as any).getExpandedKeys()).toHaveLength(0)
  })
})
