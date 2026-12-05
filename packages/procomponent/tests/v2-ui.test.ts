import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { describe, expect, it } from 'vitest'
import { Badge } from '../src/v2/components/ui/badge'
import { Button } from '../src/v2/components/ui/button'
import { Checkbox } from '../src/v2/components/ui/checkbox'
import { Input } from '../src/v2/components/ui/input'

describe('v2 base ui', () => {
  it('renders button content and emits clicks', async () => {
    const wrapper = mount(Button, {
      slots: { default: '查询' },
    })

    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.text()).toBe('查询')
    expect(wrapper.classes()).toContain('bm:bg-primary')

    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('supports disabled and outline variants', () => {
    const wrapper = mount(Button, {
      props: { variant: 'outline', disabled: true },
      slots: { default: '禁用' },
    })

    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.classes()).toContain('bm:border-input')
  })

  it('supports v-model on input', async () => {
    const Host = defineComponent({
      components: { Input },
      data: () => ({ keyword: '' }),
      template: '<Input v-model="keyword" placeholder="请输入" />',
    })
    const wrapper = mount(Host)
    const input = wrapper.find('input')

    expect(input.attributes('placeholder')).toBe('请输入')
    await input.setValue('ProTable')
    expect((wrapper.vm as unknown as { keyword: string }).keyword).toBe('ProTable')
    expect((input.element as HTMLInputElement).value).toBe('ProTable')
  })

  it('renders checkbox and emits checked changes', async () => {
    const wrapper = mount(Checkbox, {
      props: { checked: false },
    })
    const checkbox = wrapper.find('[role="checkbox"]')

    expect(checkbox.exists()).toBe(true)
    expect(checkbox.attributes('aria-checked')).toBe('false')

    await checkbox.trigger('click')

    expect(wrapper.emitted('update:checked')?.at(-1)).toEqual([true])
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
  })

  it('renders semantic badge variants', () => {
    const wrapper = mount(Badge, {
      props: { variant: 'secondary' },
      slots: { default: '草稿' },
    })

    expect(wrapper.text()).toBe('草稿')
    expect(wrapper.classes()).toContain('bm:bg-secondary')
    expect(wrapper.classes()).toContain('bm:text-secondary-foreground')
  })
})
