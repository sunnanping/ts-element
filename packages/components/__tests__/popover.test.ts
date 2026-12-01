import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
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

  it('hides on mouseleave for hover trigger', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popover, {
      props: { content: 'hover', trigger: 'hover', hideAfter: 100 },
      slots: { default: makeTrigger() },
    })
    await wrapper.find('.trigger').trigger('mouseenter')
    vi.runAllTimers()
    expect(wrapper.find('.ts-popover').exists()).toBe(true)
    await wrapper.find('.trigger').trigger('mouseleave')
    vi.runAllTimers()
    await nextTick()
    expect(wrapper.find('.ts-popover').exists()).toBe(false)
    vi.useRealTimers()
  })

  it('shows on focus trigger and hides on blur', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popover, {
      props: { content: 'focus', trigger: 'focus', hideAfter: 100 },
      slots: { default: makeTrigger() },
    })
    await wrapper.find('.trigger').trigger('focus')
    vi.runAllTimers()
    expect(wrapper.find('.ts-popover').exists()).toBe(true)
    await wrapper.find('.trigger').trigger('blur')
    vi.runAllTimers()
    await nextTick()
    expect(wrapper.find('.ts-popover').exists()).toBe(false)
    vi.useRealTimers()
  })

  it('closes on document click outside', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popover, {
      props: { content: 'outside' },
      slots: { default: makeTrigger() },
    })
    await wrapper.find('.trigger').trigger('click')
    vi.runAllTimers()
    expect(wrapper.find('.ts-popover').exists()).toBe(true)
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    vi.runAllTimers()
    await nextTick()
    expect(wrapper.find('.ts-popover').exists()).toBe(false)
    vi.useRealTimers()
  })
})
