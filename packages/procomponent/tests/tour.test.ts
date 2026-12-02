import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import Tour from '../src/components/Tour/src/tour'
import { computeTourPosition, roundedRectPath } from '../src/components/Tour/src/helpers/position'

let target: HTMLElement

function createSteps() {
  target = document.createElement('button')
  target.textContent = 'target'
  document.body.appendChild(target)
  const noop = () => target
  return [
    { title: '第一步', description: '描述一', target: noop },
    { title: '第二步', description: '描述二', target: noop },
    { title: '第三步', description: '描述三', target: noop },
  ]
}

function mountTour(props: Record<string, unknown> = {}) {
  return mount(Tour as never, {
    props: { open: true, steps: createSteps(), ...props },
    attachTo: document.body,
  })
}

function findButton(wrapper: ReturnType<typeof mountTour>, text: string) {
  return wrapper.findAll('.n-button').find(button => button.text().includes(text))
}

afterEach(() => {
  target?.remove()
  document.body.replaceChildren()
})

describe('Tour', () => {
  it('renders the current step and the mask', async () => {
    const wrapper = mountTour()
    await flushPromises()

    expect(wrapper.find('.pro-tour__card').exists()).toBe(true)
    expect(wrapper.text()).toContain('第一步')
    expect(wrapper.text()).toContain('1 / 3')
    expect(wrapper.find('.pro-tour__mask').exists()).toBe(true)

    wrapper.unmount()
  })

  it('moves between steps and emits change', async () => {
    const wrapper = mountTour()

    await findButton(wrapper, '下一步')!.trigger('click')
    await nextTick()

    expect(wrapper.emitted('change')?.[0]).toEqual([1])
    expect(wrapper.text()).toContain('第二步')
    expect(wrapper.text()).toContain('2 / 3')

    await findButton(wrapper, '上一步')!.trigger('click')
    await nextTick()

    expect(wrapper.emitted('change')?.[1]).toEqual([0])
    expect(wrapper.text()).toContain('第一步')

    wrapper.unmount()
  })

  it('finishes on the last step', async () => {
    const wrapper = mountTour()

    ;(wrapper.vm as unknown as { goTo: (index: number) => void }).goTo(2)
    await nextTick()

    await findButton(wrapper, '完成')!.trigger('click')
    await nextTick()

    expect(wrapper.emitted('finish')).toHaveLength(1)
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    expect(wrapper.find('.pro-tour__card').exists()).toBe(false)

    wrapper.unmount()
  })

  it('closes via the close button', async () => {
    const wrapper = mountTour()

    await wrapper.find('.pro-tour__close').trigger('click')
    await nextTick()

    expect(wrapper.emitted('close')?.[0]).toEqual([0])
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    expect(wrapper.find('.pro-tour__card').exists()).toBe(false)

    wrapper.unmount()
  })

  it('closes on Escape when closeable', async () => {
    const wrapper = mountTour()

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()

    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])

    wrapper.unmount()
  })

  it('does not close on Escape when not closeable', async () => {
    const wrapper = mountTour({ closeable: false })

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()

    expect(wrapper.emitted('update:open')).toBeUndefined()
    expect(wrapper.find('.pro-tour__close').exists()).toBe(false)

    wrapper.unmount()
  })

  it('closes when clicking the mask if maskClosable', async () => {
    const wrapper = mountTour({ maskClosable: true })

    await wrapper.find('.pro-tour__mask-catcher').trigger('click')
    await nextTick()

    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])

    wrapper.unmount()
  })

  it('hides the mask with showMask false and centers when target is null', async () => {
    const wrapper = mountTour({
      showMask: false,
      steps: [{ title: '无目标', description: '居中显示', target: () => null }],
    })
    await flushPromises()

    expect(wrapper.find('.pro-tour__mask').exists()).toBe(false)
    expect(wrapper.find('.pro-tour__card').exists()).toBe(true)
    expect(wrapper.text()).toContain('无目标')

    wrapper.unmount()
  })

  it('supports imperative control through the exposed API', async () => {
    const wrapper = mount(Tour as never, {
      props: { open: false, defaultActive: 1, steps: createSteps() },
      attachTo: document.body,
    })

    expect(wrapper.find('.pro-tour__card').exists()).toBe(false)

    const api = wrapper.vm as unknown as {
      start: () => void
      next: () => void
      prev: () => void
    }

    api.start()
    await nextTick()

    expect(wrapper.emitted('update:open')?.[0]).toEqual([true])
    expect(wrapper.text()).toContain('第二步')

    api.next()
    await nextTick()
    expect(wrapper.text()).toContain('第三步')

    api.prev()
    await nextTick()
    expect(wrapper.text()).toContain('第二步')

    wrapper.unmount()
  })

  it('restarts from defaultActive when opened again', async () => {
    const wrapper = mountTour({ defaultActive: 0 })
    await flushPromises()

    ;(wrapper.vm as unknown as { goTo: (index: number) => void }).goTo(2)
    await nextTick()
    expect(wrapper.text()).toContain('3 / 3')

    await wrapper.find('.pro-tour__close').trigger('click')
    await nextTick()
    await wrapper.setProps({ open: false })
    await nextTick()
    await wrapper.setProps({ open: true })
    await flushPromises()

    expect(wrapper.text()).toContain('第一步')
    expect(wrapper.text()).toContain('1 / 3')

    wrapper.unmount()
  })

  it('renders nothing when there are no steps', async () => {
    const wrapper = mountTour({ steps: [] })
    await flushPromises()

    expect(wrapper.find('.pro-tour').exists()).toBe(false)

    wrapper.unmount()
  })
})

describe('computeTourPosition', () => {
  const viewport = { width: 1000, height: 800 }
  const tooltip = { width: 200, height: 100 }

  it('places the tooltip below the target when there is room', () => {
    const result = computeTourPosition(
      { left: 400, top: 100, width: 100, height: 40 },
      tooltip,
      'auto',
      12,
      viewport,
    )

    expect(result.placement).toBe('bottom')
    expect(result.top).toBe(152)
    expect(result.left).toBe(350)
  })

  it('flips to the opposite side when the preferred side overflows', () => {
    const result = computeTourPosition(
      { left: 400, top: 700, width: 100, height: 80 },
      tooltip,
      'bottom',
      12,
      viewport,
    )

    expect(result.placement).toBe('top')
    expect(result.top).toBe(700 - 12 - 100)
  })

  it('clamps the tooltip inside the viewport', () => {
    const result = computeTourPosition(
      { left: 990, top: 10, width: 10, height: 10 },
      tooltip,
      'right',
      12,
      viewport,
    )

    expect(result.left).toBeLessThanOrEqual(viewport.width - tooltip.width)
    expect(result.left).toBeGreaterThanOrEqual(0)
    expect(result.top).toBeGreaterThanOrEqual(0)
  })

  it('builds a rounded rectangle path', () => {
    const path = roundedRectPath(10, 10, 40, 20, 6)
    expect(path.startsWith('M16,10')).toBe(true)
    expect(path.endsWith('Z')).toBe(true)
  })
})
