import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Checkbox, CheckboxGroup } from '../src/checkbox/Checkbox'

describe('Checkbox', () => {
  it('renders correctly', () => {
    const wrapper = mount(Checkbox, { props: { label: 'apple' }, slots: { default: 'Apple' } })
    expect(wrapper.find('.ts-checkbox').exists()).toBe(true)
    expect(wrapper.find('.ts-checkbox__label').text()).toBe('Apple')
  })

  it('shows indeterminate class', () => {
    const wrapper = mount(Checkbox, { props: { indeterminate: true } })
    expect(wrapper.classes()).toContain('ts-checkbox--indeterminate')
  })

  it('toggle boolean value on change', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: false, label: 'a' } })
    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([true])
  })

  it('supports array model (group mode)', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: ['a'], label: 'b' } })
    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([['a', 'b']])
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: false, disabled: true } })
    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('CheckboxGroup renders wrapper', () => {
    const wrapper = mount(CheckboxGroup, { slots: { default: 'hello' } })
    expect(wrapper.find('.ts-checkbox-group').exists()).toBe(true)
  })
})
