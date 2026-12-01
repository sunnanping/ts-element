import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { TimePicker } from '../src/time-picker/TimePicker'

describe('TimePicker', () => {
  it('renders native time input', () => {
    const wrapper = mount(TimePicker)
    const inputs = wrapper.findAll('input[type="time"]')
    expect(inputs.length).toBe(1)
  })

  it('displays modelValue in HH:mm:ss format', () => {
    const wrapper = mount(TimePicker, { props: { modelValue: '10:30:45' } })
    const input = wrapper.find('input[type="time"]')
    expect(input.attributes('value')).toBe('10:30:45')
  })

  it('supports Date object as modelValue', () => {
    const wrapper = mount(TimePicker, {
      props: { modelValue: new Date(2025, 0, 1, 14, 15, 30) },
    })
    const input = wrapper.find('input[type="time"]')
    expect(input.attributes('value')).toBe('14:15:30')
  })

  it('emits update:modelValue on input', async () => {
    const wrapper = mount(TimePicker)
    const input = wrapper.find('input[type="time"]')
    ;(input.element as HTMLInputElement).value = '09:00:00'
    await input.trigger('input')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('change')).toBeTruthy()
  })

  it('renders with disabled class when disabled=true', () => {
    const wrapper = mount(TimePicker, { props: { disabled: true } })
    expect(wrapper.classes()).toContain('ts-time-picker--disabled')
    const input = wrapper.find('input[type="time"]')
    expect(input.attributes('disabled')).toBeDefined()
  })

  it('renders range mode with two inputs', () => {
    const wrapper = mount(TimePicker, { props: { range: true } })
    const inputs = wrapper.findAll('input[type="time"]')
    expect(inputs.length).toBe(2)
    expect(wrapper.classes()).toContain('ts-time-picker--range')
  })

  it('range mode emits array value', async () => {
    const wrapper = mount(TimePicker, { props: { range: true } })
    const inputs = wrapper.findAll('input[type="time"]')
    ;(inputs[0].element as HTMLInputElement).value = '08:00:00'
    await inputs[0].trigger('input')
    const emitted = wrapper.emitted('update:modelValue')![0] as string[]
    expect(Array.isArray(emitted[0])).toBe(true)
  })

  it('supports step prop', () => {
    const wrapper = mount(TimePicker, { props: { step: 300 } })
    const input = wrapper.find('input[type="time"]')
    expect(input.attributes('step')).toBe('300')
  })

  it('supports clearable + clear button', async () => {
    const wrapper = mount(TimePicker, { props: { modelValue: '10:00:00', clearable: true } })
    const clear = wrapper.find('.ts-time-picker__clear')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
  })

  it('supports custom class prop', () => {
    const wrapper = mount(TimePicker, { props: { class: 'my-custom-class' } })
    expect(wrapper.classes()).toContain('my-custom-class')
  })

  it('supports placeholder', () => {
    const wrapper = mount(TimePicker, { props: { placeholder: '请选时间' } })
    const input = wrapper.find('input[type="time"]')
    expect(input.attributes('placeholder')).toBe('请选时间')
  })
})
