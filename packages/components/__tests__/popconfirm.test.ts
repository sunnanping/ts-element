import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { Popconfirm } from '../src/popconfirm/Popconfirm'

describe('Popconfirm', () => {
  const makeTrigger = () => h('button', { class: 'trigger' }, 'Delete')

  it('renders trigger element', () => {
    const wrapper = mount(Popconfirm, { slots: { default: makeTrigger() } })
    expect(wrapper.find('.trigger').exists()).toBe(true)
  })

  it('shows confirm/cancel buttons after click trigger', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popconfirm, { slots: { default: makeTrigger() } })
    await wrapper.find('.trigger').trigger('click')
    vi.runAllTimers()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(true)
    expect(wrapper.findAll('.ts-popconfirm__btn').length).toBe(2)
    vi.useRealTimers()
  })

  it('shows custom confirmText and cancelText', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popconfirm, {
      props: { confirmText: 'OK', cancelText: 'NO' },
      slots: { default: makeTrigger() },
    })
    await wrapper.find('.trigger').trigger('click')
    vi.runAllTimers()
    const btns = wrapper.findAll('.ts-popconfirm__btn')
    expect(btns[1].text()).toBe('OK')
    expect(btns[0].text()).toBe('NO')
    vi.useRealTimers()
  })

  it('applies iconColor style', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popconfirm, {
      props: { iconColor: '#ff0000' },
      slots: { default: makeTrigger() },
    })
    await wrapper.find('.trigger').trigger('click')
    vi.runAllTimers()
    // Browser converts #ff0000 to rgb(255, 0, 0)
    expect(wrapper.find('.ts-popconfirm__icon').attributes('style')).toContain('255, 0, 0')
    vi.useRealTimers()
  })

  it('emits confirm on confirm button click', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popconfirm, { slots: { default: makeTrigger() } })
    await wrapper.find('.trigger').trigger('click')
    vi.runAllTimers()
    const confirmBtn = wrapper.find('.ts-popconfirm__btn--confirm')
    await confirmBtn.trigger('click')
    expect(wrapper.emitted('confirm')).toBeTruthy()
    vi.useRealTimers()
  })

  it('emits cancel on cancel button click', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popconfirm, { slots: { default: makeTrigger() } })
    await wrapper.find('.trigger').trigger('click')
    vi.runAllTimers()
    const cancelBtn = wrapper.find('.ts-popconfirm__btn--cancel')
    await cancelBtn.trigger('click')
    expect(wrapper.emitted('cancel')).toBeTruthy()
    vi.useRealTimers()
  })

  it('shows and hides with hover trigger', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popconfirm, {
      props: { trigger: 'hover' },
      slots: { default: makeTrigger() },
    })
    await wrapper.find('.trigger').trigger('mouseenter')
    vi.runAllTimers()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(true)
    await wrapper.find('.trigger').trigger('mouseleave')
    vi.runAllTimers()
    await nextTick()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(false)

    // popover 上的 mouseenter 取消隐藏定时器
    await wrapper.find('.trigger').trigger('mouseenter')
    vi.runAllTimers()
    await wrapper.find('.ts-popconfirm').trigger('mouseenter')
    await wrapper.find('.ts-popconfirm').trigger('mouseleave')
    vi.runAllTimers()
    await nextTick()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(false)
    vi.useRealTimers()
  })

  it('shows and hides with focus trigger', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popconfirm, {
      props: { trigger: 'focus' },
      slots: { default: makeTrigger() },
    })
    await wrapper.find('.trigger').trigger('focus')
    vi.runAllTimers()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(true)
    await wrapper.find('.trigger').trigger('blur')
    vi.runAllTimers()
    await nextTick()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(false)
    vi.useRealTimers()
  })

  it('closes on document click outside', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Popconfirm, { slots: { default: makeTrigger() } })
    await wrapper.find('.trigger').trigger('click')
    vi.runAllTimers()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(true)
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    vi.runAllTimers()
    await nextTick()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(false)
    vi.useRealTimers()
  })
})
