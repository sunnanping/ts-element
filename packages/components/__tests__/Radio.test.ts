import { describe, it, expect } from 'vitest'
import { h } from 'vue'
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

  it('RadioGroup 继承 disabled 并应用 fill/textColor', () => {
    const wrapper = mount(RadioGroup, {
      props: { modelValue: 'a', disabled: true, fill: 'rgb(1, 2, 3)', textColor: 'rgb(4, 5, 6)' },
      slots: { default: () => [h(Radio, { modelValue: 'a', label: 'a' }, () => 'A')] },
    })
    const radio = wrapper.findComponent(Radio)
    expect(radio.find('input').attributes('disabled')).toBeDefined()
    const inner = radio.find('.ts-radio__inner').element as HTMLElement
    expect(inner.style.backgroundColor).toBe('rgb(1, 2, 3)')
    const label = radio.find('.ts-radio__label').element as HTMLElement
    expect(label.style.color).toBe('rgb(4, 5, 6)')
  })
})
