import { flushPromises, mount } from '@vue/test-utils'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import ProText from '../src/components/ProText/src'

beforeAll(() => {
  Object.defineProperty(document, 'execCommand', {
    configurable: true,
    writable: true,
    value: vi.fn(() => true),
  })
})

function mountText(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) {
  return mount(ProText as any, {
    props: { text: '斑马文本', ...props },
    attrs,
  })
}

describe('ProText', () => {
  it('renders the text inside NText', () => {
    const wrapper = mountText()

    expect(wrapper.find('.n-text').exists()).toBe(true)
    expect(wrapper.text()).toContain('斑马文本')
  })

  it('passes type through to NText in both modes', () => {
    const plainDefault = mountText()
    const plainSuccess = mountText({ type: 'success' })
    const ellipsisDefault = mountText({ ellipsis: true })
    const ellipsisSuccess = mountText({ ellipsis: true, type: 'success' })

    expect(plainSuccess.find('.n-text').attributes('style')).not.toBe(
      plainDefault.find('.n-text').attributes('style'),
    )
    expect(ellipsisSuccess.find('.n-text').attributes('style')).not.toBe(
      ellipsisDefault.find('.n-text').attributes('style'),
    )
  })

  it('renders the copy button only when copyable and the text is not empty', () => {
    expect(mountText().find('.pro-text__copy').exists()).toBe(false)
    expect(mountText({ copyable: true }).find('.pro-text__copy').exists()).toBe(true)
    expect(mountText({ copyable: true, text: '' }).find('.pro-text__copy').exists()).toBe(false)
  })

  it('emits copy and shows the check mark on click', async () => {
    const wrapper = mountText({ copyable: true, text: 'copy me' })

    await wrapper.find('.pro-text__copy').trigger('click')
    await flushPromises()

    expect(wrapper.emitted('copy')?.[0]).toEqual(['copy me'])
    expect(wrapper.find('.pro-text__copy--copied').exists()).toBe(true)
    expect(wrapper.find('.pro-text__copy').attributes('aria-label')).toBe('已复制')

    wrapper.unmount()
  })

  it('supports Enter and Space on the copy button', async () => {
    const wrapper = mountText({ copyable: true })

    await wrapper.find('.pro-text__copy').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(wrapper.emitted('copy')).toHaveLength(1)

    await wrapper.find('.pro-text__copy').trigger('keydown', { key: ' ' })
    await flushPromises()
    expect(wrapper.emitted('copy')).toHaveLength(2)

    wrapper.unmount()
  })

  it('stops click propagation from the copy button', async () => {
    const onClick = vi.fn()
    const wrapper = mountText({ copyable: true }, { onClick })

    await wrapper.find('.pro-text__copy').trigger('click')
    await flushPromises()

    expect(onClick).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('keeps class and style on the root in ellipsis mode', () => {
    const wrapper = mountText(
      { ellipsis: true, text: '很长很长的一段文本，用于验证省略模式下属性透传' },
      { class: 'my-text', style: 'color: red' },
    )

    const root = wrapper.find('.n-text')
    expect(root.classes()).toContain('my-text')
    expect(root.attributes('style')).toContain('color: red')
  })

  it('wraps ellipsis mode in a div root', () => {
    const wrapper = mountText({ ellipsis: true })

    expect(wrapper.find('.n-text').element.tagName).toBe('DIV')
    expect(wrapper.find('.text-clamp').exists()).toBe(true)
  })
})
