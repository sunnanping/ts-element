import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { Tour, showTour, closeTour } from '../src/tour/Tour'

async function flush(times = 10) {
  for (let i = 0; i < times; i++) {
    await Promise.resolve()
    await nextTick()
  }
}

describe('Tour', () => {
  it('renders nothing initially', () => {
    const wrapper = mount(Tour, { attachTo: document.body })
    // 初始状态下 globalState.visible=false 且 globalSteps 空 -> 返回 null
    expect(wrapper.html()).toBe('')
  })

  it('mounts Tour component without props errors', () => {
    const wrapper = mount(Tour, { attachTo: document.body })
    // 只要不抛错就算通过
    expect(wrapper.exists()).toBe(true)
  })

  it('has expected name', () => {
    const wrapper = mount(Tour, { attachTo: document.body })
    expect(wrapper.vm.$options.name).toBe('TsTour')
  })

  it('supports repeated mount/unmount', () => {
    const w1 = mount(Tour)
    expect(w1.exists()).toBe(true)
    w1.unmount()
    const w2 = mount(Tour)
    expect(w2.exists()).toBe(true)
  })

  it('renders null when global steps are empty', () => {
    const wrapper = mount(Tour, { attachTo: document.body })
    // globalSteps 默认是空数组，所以 Tour 应该返回 null
    expect(wrapper.html() === '' || wrapper.html() === null).toBe(true)
  })

  it('showTour renders steps and supports next/prev/goto/close handlers', async () => {
    const wrapper = mount(Tour, { attachTo: document.body })
    await flush()
    const handler = showTour({
      steps: [
        { title: '第一步', content: '内容一' },
        { title: '第二步', content: '内容二' },
      ],
    })
    await flush()

    expect(document.querySelector('.ts-tour')).toBeTruthy()
    expect(document.querySelector('.ts-tour__title')?.textContent).toBe('第一步')
    expect(document.querySelector('.ts-tour__progress')?.textContent).toContain('1 / 2')

    handler.next()
    await flush()
    expect(document.querySelector('.ts-tour__title')?.textContent).toBe('第二步')

    handler.prev()
    await flush()
    expect(document.querySelector('.ts-tour__title')?.textContent).toBe('第一步')

    handler.goto(1)
    await flush()
    expect(document.querySelector('.ts-tour__title')?.textContent).toBe('第二步')

    handler.goto(99)
    handler.prev()
    await flush()

    closeTour()
    await flush()
    expect(document.querySelector('.ts-tour')).toBeFalsy()
    wrapper.unmount()
  })

  it('supports next/prev/close buttons and finish', async () => {
    const wrapper = mount(Tour, { attachTo: document.body })
    await flush()
    showTour({
      steps: [{ title: 'A' }, { title: 'B' }],
    })
    await flush()

    await document.querySelector<HTMLElement>('.ts-tour__btn--next')!.click()
    await flush()
    expect(document.querySelector('.ts-tour__title')?.textContent).toBe('B')

    await document.querySelector<HTMLElement>('.ts-tour__btn--prev')!.click()
    await flush()
    expect(document.querySelector('.ts-tour__title')?.textContent).toBe('A')

    // 最后一步点击“完成”
    await document.querySelector<HTMLElement>('.ts-tour__btn--next')!.click()
    await flush()
    await document.querySelector<HTMLElement>('.ts-tour__btn--next')!.click()
    await flush()
    expect(document.querySelector('.ts-tour')).toBeFalsy()
    wrapper.unmount()
  })

  it('closes via close button and Escape key', async () => {
    const wrapper = mount(Tour, { attachTo: document.body })
    await flush()
    showTour({ steps: [{ title: 'Close me' }] })
    await flush()
    await document.querySelector<HTMLElement>('.ts-tour__close')!.click()
    await flush()
    expect(document.querySelector('.ts-tour')).toBeFalsy()

    showTour({ steps: [{ title: 'Esc me' }] })
    await flush()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flush()
    expect(document.querySelector('.ts-tour')).toBeFalsy()
    wrapper.unmount()
  })

  it('closes on mask click unless maskCloseable is false', async () => {
    const wrapper = mount(Tour, { attachTo: document.body })
    await flush()
    showTour({ steps: [{ title: 'Mask' }] })
    await flush()
    await document.querySelector<HTMLElement>('.ts-tour__mask')!.click()
    await flush()
    expect(document.querySelector('.ts-tour')).toBeFalsy()

    showTour({ steps: [{ title: 'No mask close', maskCloseable: false }] })
    await flush()
    await document.querySelector<HTMLElement>('.ts-tour__mask')!.click()
    await flush()
    expect(document.querySelector('.ts-tour')).toBeTruthy()
    closeTour()
    await flush()
    wrapper.unmount()
  })

  it('positions bubble for all placement variants and target element', async () => {
    const target = document.createElement('button')
    target.id = 'tour-target'
    document.body.appendChild(target)
    target.getBoundingClientRect = () =>
      ({ top: 10, left: 20, width: 30, height: 40 }) as DOMRect

    const wrapper = mount(Tour, { attachTo: document.body })
    await flush()
    const placements = [
      'top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end', 'left', 'right',
    ] as const
    const handler = showTour({
      steps: placements.map((placement) => ({ title: placement, target: '#tour-target', placement })),
    })
    await flush()
    for (let i = 0; i < placements.length; i++) {
      handler.goto(i)
      await flush()
      expect(document.querySelector('.ts-tour__bubble')).toBeTruthy()
    }
    closeTour()
    await flush()
    wrapper.unmount()
    target.remove()
  })
})
