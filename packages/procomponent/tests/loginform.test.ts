import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import LoginForm from '../src/components/LoginForm/src/index.vue'

const schema = [
  { title: '账号', key: 'username', valueType: 'text' },
  { title: '密码', key: 'password', valueType: 'text' },
]

describe('LoginForm', () => {
  it('renders ProForm from schema and emits finish with the submitted values', async () => {
    const wrapper = mount(LoginForm as any, {
      props: { title: '登录', schema },
    })
    await flushPromises()

    const inputs = wrapper.findAll('input')
    expect(inputs).toHaveLength(2)

    await inputs[0].setValue('admin')
    await inputs[1].setValue('123456')

    const loginButton = wrapper.findAll('button').find(button => button.text().includes('登录'))
    expect(loginButton).toBeTruthy()
    await loginButton!.trigger('click')
    await flushPromises()

    expect(wrapper.emitted('finish')?.[0]?.[0]).toMatchObject({
      username: 'admin',
      password: '123456',
    })
  })

  it('does not rely on an undefined bg-muted utility', async () => {
    const wrapper = mount(LoginForm as any, {
      props: { title: '登录', type: 'card', schema },
    })
    await flushPromises()

    expect(wrapper.html()).not.toContain('bg-muted')
  })
})
