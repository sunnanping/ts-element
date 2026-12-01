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

  it('applies custom popperClass when visible', () => {
    const wrapper = mount(Tooltip, {
      props: { content: 'hi', visible: true, popperClass: 'my-tooltip' },
      slots: { default: makeTrigger() },
    })
    expect(wrapper.find('.ts-tooltip').classes()).toContain('my-tooltip')
  })

  it('emits update:visible when visible prop changes', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Tooltip, {
      props: { content: 'hello' },
      slots: { default: makeTrigger() },
    })
    const trigger = wrapper.find('button')
    await trigger.trigger('mouseenter')
    vi.runAllTimers()
    expect(wrapper.emitted('update:visible')).toBeTruthy()
    vi.useRealTimers()
  })

  it('supports disabled prop to prevent showing', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Tooltip, {
      props: { content: 'hello', disabled: true },
      slots: { default: makeTrigger() },
    })
    await wrapper.find('button').trigger('mouseenter')
    vi.runAllTimers()
    // When disabled, tooltip should not show
    expect(wrapper.find('.ts-tooltip').exists()).toBe(false)
    vi.useRealTimers()
  })
})
