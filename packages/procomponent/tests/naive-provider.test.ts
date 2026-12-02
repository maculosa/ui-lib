import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import NaiveProvider from '../src/components/NaiveProvider/src'

describe('NaiveProvider', () => {
  it('renders default slot content', () => {
    const wrapper = mount(NaiveProvider as any, {
      slots: { default: () => 'provider content' },
    })

    expect(wrapper.text()).toContain('provider content')
  })

  it('re-renders the slot when its reactive content changes', async () => {
    const text = ref('first')

    const wrapper = mount(NaiveProvider as any, {
      slots: { default: () => text.value },
    })
    expect(wrapper.text()).toContain('first')

    text.value = 'second'
    await flushPromises()

    expect(wrapper.text()).toContain('second')
  })

  it('forwards config props to NConfigProvider', () => {
    const wrapper = mount(NaiveProvider as any, {
      props: { tag: 'section' },
      slots: { default: () => 'content' },
    })

    expect(wrapper.element.tagName).toBe('SECTION')
  })

  it('does not leak child provider config onto the root element', () => {
    const wrapper = mount(NaiveProvider as any, {
      props: {
        message: { max: 2, placement: 'bottom-left' },
        notification: { max: 1 },
        loadingBar: { loadingBarStyle: { loading: { background: 'red' } } },
      },
      slots: { default: () => 'content' },
    })

    const root = wrapper.element
    expect(root.hasAttribute('message')).toBe(false)
    expect(root.hasAttribute('notification')).toBe(false)
    expect(root.hasAttribute('loading-bar')).toBe(false)
  })
})
