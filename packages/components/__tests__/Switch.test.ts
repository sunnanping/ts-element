import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Switch } from '../src/switch/Switch'

describe('Switch', () => {
  it('renders correctly', () => {
    const wrapper = mount(Switch)
    expect(wrapper.find('.ts-switch').exists()).toBe(true)
    expect(wrapper.attributes('role')).toBe('switch')
  })

  it('applies checked class when modelValue matches activeValue', () => {
    const wrapper = mount(Switch, { props: { modelValue: true } })
    expect(wrapper.classes()).toContain('ts-switch--checked')
  })

  it('emits update:modelValue on click', async () => {
    const wrapper = mount(Switch, { props: { modelValue: false } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([true])
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(Switch, { props: { disabled: true } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('supports custom active/inactive values', async () => {
    const wrapper = mount(Switch, {
      props: { modelValue: 'off', activeValue: 'on', inactiveValue: 'off' },
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['on'])
  })

  it('applies borderColor style', () => {
    const wrapper = mount(Switch, { props: { borderColor: 'rgb(7, 8, 9)' } })
    expect((wrapper.element as HTMLElement).style.borderColor).toBe('rgb(7, 8, 9)')
  })
})
