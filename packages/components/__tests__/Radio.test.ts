import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Radio, RadioGroup } from '../src/radio/Radio'

describe('Radio', () => {
  it('renders correctly', () => {
    const wrapper = mount(Radio, { props: { label: 'a' }, slots: { default: 'Option A' } })
    expect(wrapper.find('.ts-radio').exists()).toBe(true)
    expect(wrapper.find('.ts-radio__label').text()).toBe('Option A')
  })

  it('shows checked state when modelValue matches label', () => {
    const wrapper = mount(Radio, { props: { modelValue: 'a', label: 'a' } })
    expect(wrapper.classes()).toContain('ts-radio--checked')
  })

  it('emits update:modelValue on change', async () => {
    const wrapper = mount(Radio, { props: { modelValue: '', label: 'a' } })
    const input = wrapper.find('input')
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['a'])
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(Radio, { props: { modelValue: '', label: 'a', disabled: true } })
    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('RadioGroup renders children', () => {
    const wrapper = mount(RadioGroup, {
      slots: { default: [Radio as any, Radio as any] },
    })
    expect(wrapper.find('.ts-radio-group').exists()).toBe(true)
  })
})
