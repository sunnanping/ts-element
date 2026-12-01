import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Tooltip } from '../src/tooltip/Tooltip'

describe('Tooltip', () => {
  const makeTrigger = () => h('button', 'Hover me')

  it('renders trigger element', () => {
    const wrapper = mount(Tooltip, {
      props: { content: 'hello', visible: false },
      slots: { default: makeTrigger() },
    })
    expect(wrapper.find('button').exists()).toBe(true)
  })

  it('renders popper when visible is true', () => {
    const wrapper = mount(Tooltip, {
      props: { content: 'hello', visible: true },
      slots: { default: makeTrigger() },
    })
    expect(wrapper.find('.ts-tooltip').exists()).toBe(true)
    expect(wrapper.find('.ts-tooltip__content').text()).toBe('hello')
  })

  it('applies placement class', () => {
    const wrapper = mount(Tooltip, {
      props: { content: 'hello', visible: true, placement: 'bottom' },
      slots: { default: makeTrigger() },
    })
    expect(wrapper.classes()).toContain('ts-tooltip-wrapper')
    const popper = wrapper.find('.ts-tooltip')
    expect(popper.classes()).toContain('ts-tooltip--bottom')
  })

  it('hover trigger shows tooltip', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Tooltip, {
      props: { content: 'hello' },
      slots: { default: makeTrigger() },
    })
    const trigger = wrapper.find('button')
    await trigger.trigger('mouseenter')
    vi.runAllTimers()
    expect(wrapper.find('.ts-tooltip').exists()).toBe(true)
    vi.useRealTimers()
  })

  it('click trigger toggles tooltip', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Tooltip, {
      props: { content: 'hello', trigger: 'click' },
      slots: { default: makeTrigger() },
    })
    const trigger = wrapper.find('button')
    await trigger.trigger('click')
    vi.runAllTimers()
    expect(wrapper.find('.ts-tooltip').exists()).toBe(true)
    vi.useRealTimers()
  })
})
