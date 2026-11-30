import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { describe, expect, it } from 'vitest'
import ProDescriptions from '../src/components/ProDescriptions/src'

const columns = [
  { title: '订单号', key: 'orderNo' },
  { title: '备注', key: 'remark' },
]

function mountDescriptions(props: Record<string, unknown> = {}) {
  return mount(ProDescriptions as any, {
    props: { columns, ...props },
  })
}

describe('ProDescriptions', () => {
  it('renders data values by column key', () => {
    const wrapper = mountDescriptions({
      data: { orderNo: 'BM-001', remark: '加急' },
    })

    expect(wrapper.text()).toContain('订单号')
    expect(wrapper.text()).toContain('BM-001')
    expect(wrapper.text()).toContain('加急')
  })

  it('falls back to "-" for empty values', () => {
    const wrapper = mountDescriptions({
      data: { orderNo: 'BM-001', remark: null },
    })

    const items = wrapper.findAll('.n-descriptions-table-content')
    expect(items.at(-1)?.text()).toBe('-')
  })

  it('supports custom emptyText and keeps 0 as a value', () => {
    const wrapper = mountDescriptions({
      data: { orderNo: 0, remark: '' },
      emptyText: '暂无',
      columns: [
        { title: '数量', key: 'orderNo' },
        { title: '备注', key: 'remark' },
      ],
    })

    const items = wrapper.findAll('.n-descriptions-table-content')
    expect(items.at(0)?.text()).toBe('0')
    expect(items.at(1)?.text()).toBe('暂无')
  })

  it('lets render own the content even when the value is empty', () => {
    const wrapper = mountDescriptions({
      data: { orderNo: undefined },
      columns: [
        {
          title: '订单号',
          key: 'orderNo',
          render: (value: unknown) => h('strong', { class: 'custom' }, `raw:${String(value)}`),
        },
      ],
    })

    expect(wrapper.find('.custom').text()).toBe('raw:undefined')
    expect(wrapper.text()).not.toContain('-')
  })

  it('applies numeric labelWidth to label style', () => {
    const wrapper = mountDescriptions({
      data: { orderNo: 'BM-001' },
      bordered: true,
      labelPlacement: 'left',
      labelWidth: 120,
    })

    expect(wrapper.find('th').attributes('style')).toContain('width: 120px')
  })

  it('merges labelWidth into object labelStyle with labelWidth winning', () => {
    const wrapper = mountDescriptions({
      data: { orderNo: 'BM-001' },
      bordered: true,
      labelPlacement: 'left',
      labelWidth: '8em',
      labelStyle: { color: 'red', width: '40px' },
    })

    const style = wrapper.find('th').attributes('style') ?? ''
    expect(style).toContain('color: red')
    expect(style).toContain('width: 8em')
  })

  it('appends labelWidth to string labelStyle', () => {
    const wrapper = mountDescriptions({
      data: { orderNo: 'BM-001' },
      bordered: true,
      labelPlacement: 'left',
      labelWidth: 96,
      labelStyle: 'color: red',
    })

    const style = wrapper.find('th').attributes('style') ?? ''
    expect(style).toContain('color: red')
    expect(style).toContain('width: 96px')
  })
})
