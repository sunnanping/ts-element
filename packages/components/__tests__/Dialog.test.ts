import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { Dialog } from '../src/dialog/Dialog'

describe('Dialog', () => {
  it('renders nothing when modelValue=false with destroyOnClose', () => {
    const wrapper = mount(Dialog, { props: { modelValue: false, destroyOnClose: true } })
    expect(wrapper.find('.ts-dialog').exists()).toBe(false)
  })

  it('renders when modelValue is true', async () => {
    const wrapper = mount(Dialog, { props: { modelValue: false } })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(wrapper.find('.ts-dialog').exists()).toBe(true)
  })

  it('emits open when opened', async () => {
    const wrapper = mount(Dialog, { props: { modelValue: false } })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(wrapper.emitted('open')).toBeTruthy()
  })

  it('shows title and body content', async () => {
    const wrapper = mount(Dialog, {
      props: { modelValue: false, title: 'Hello' },
      slots: { default: '<p>dialog body</p>' },
    })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(wrapper.find('.ts-dialog__title').text()).toContain('Hello')
    expect(wrapper.find('.ts-dialog__body').text()).toContain('dialog body')
  })

  it('click close button triggers close', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Dialog, { props: { modelValue: true } })
    await nextTick()
    await wrapper.find('.ts-dialog__close').trigger('click')
    vi.runAllTimers()
    expect(wrapper.emitted('close')).toBeTruthy()
    vi.useRealTimers()
  })
})
