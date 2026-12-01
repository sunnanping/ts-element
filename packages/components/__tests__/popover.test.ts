import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Popover } from '../src/popover/Popover'

describe('Popover', () => {
  const makeTrigger = () => h('button', { class: 'trigger' }, 'click me')

  it('renders trigger element', () => {
    const wrapper = mount(Popover, {
      props: { content: 'hello' },
      slots: { default: makeTrigger() },
    })
    expect(wrapper.find('.trigger').exists()).toBe(true)
  })

  it('renders content when visible prop is true', () => {
    const wrapper = mount(Popover, {
      props: { content: 'hello', visible: true },
      slots: { default: makeTrigger() },
    })
    expect(wrapper.find('.ts-popover').exists()).toBe(true)
    expect(wrapper.find('.ts-popover__body').text()).toBe('hello')
  })

  it('applies placement class', () => {
    const wrapper = mount(Popover, {
      props: { content: 'hi', visible: true, placement: 'top' },
      slots: { default: makeTrigger() },
    })
    expect(wrapper.find('.ts-popover').classes()).toContain('ts-popover--top')
  })

  it('click trigger shows and hides popover', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popover, {
      props: { content: 'toggle' },
      slots: { default: makeTrigger() },
    })
    expect(wrapper.find('.ts-popover').exists()).toBe(false)
    await wrapper.find('.trigger').trigger('click')
    vi.runAllTimers()
    expect(wrapper.find('.ts-popover').exists()).toBe(true)
    vi.useRealTimers()
  })

  it('hover trigger shows popover', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popover, {
      props: { content: 'hover-me', trigger: 'hover' },
      slots: { default: makeTrigger() },
    })
    await wrapper.find('.trigger').trigger('mouseenter')
    vi.runAllTimers()
    expect(wrapper.find('.ts-popover').exists()).toBe(true)
    vi.useRealTimers()
  })

  it('renders title when provided', () => {
    const wrapper = mount(Popover, {
      props: { title: 'My Title', content: 'body', visible: true },
      slots: { default: makeTrigger() },
    })
    expect(wrapper.find('.ts-popover__title').text()).toBe('My Title')
  })
})
