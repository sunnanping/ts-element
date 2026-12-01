import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { DateTimePicker } from '../src/date-time-picker/DateTimePicker'

describe('DateTimePicker', () => {
  it('renders placeholder when empty', () => {
    const wrapper = mount(DateTimePicker)
    expect(wrapper.find('.ts-date-time-picker__selected').text()).toBe('请选择日期时间')
  })

  it('formats modelValue for display', () => {
    const wrapper = mount(DateTimePicker, {
      props: { modelValue: '2025-06-15 10:30:00' },
    })
    expect(wrapper.find('.ts-date-time-picker__selected').text()).toContain('2025-06-15')
  })

  it('opens and closes popper', async () => {
    const wrapper = mount(DateTimePicker)
    await wrapper.find('.ts-date-time-picker__wrapper').trigger('click')
    expect(wrapper.find('.ts-date-time-picker__popper').exists()).toBe(true)
    expect(wrapper.classes()).toContain('ts-date-time-picker--focus')
    await wrapper.find('.ts-date-time-picker__wrapper').trigger('click')
    expect(wrapper.find('.ts-date-time-picker__popper').exists()).toBe(false)
  })

  it('does not open when disabled', async () => {
    const wrapper = mount(DateTimePicker, { props: { disabled: true } })
    await wrapper.find('.ts-date-time-picker__wrapper').trigger('click')
    expect(wrapper.find('.ts-date-time-picker__popper').exists()).toBe(false)
  })

  it('emits a Date when valueFormat is empty', async () => {
    const wrapper = mount(DateTimePicker)
    await wrapper.find('.ts-date-time-picker__wrapper').trigger('click')
    const input = wrapper.find('.ts-date-time-picker__native')
    ;(input.element as HTMLInputElement).value = '2025-07-01T12:00:00'
    await input.trigger('input')
    const emitted = wrapper.emitted('update:modelValue')?.[0][0]
    expect(emitted).toBeInstanceOf(Date)
    expect(wrapper.emitted('change')).toBeTruthy()
    expect(wrapper.find('.ts-date-time-picker__popper').exists()).toBe(false)
  })

  it('emits a formatted string when valueFormat is set', async () => {
    const wrapper = mount(DateTimePicker, { props: { valueFormat: 'YYYY-MM-DD HH:mm:ss' } })
    await wrapper.find('.ts-date-time-picker__wrapper').trigger('click')
    const input = wrapper.find('.ts-date-time-picker__native')
    ;(input.element as HTMLInputElement).value = '2025-07-01T12:00:00'
    await input.trigger('input')
    expect(wrapper.emitted('update:modelValue')?.[0][0]).toBe('2025-07-01 12:00:00')
  })

  it('clears the current value', async () => {
    const wrapper = mount(DateTimePicker, {
      props: { modelValue: '2025-06-15 10:30:00', clearable: true },
    })
    await wrapper.find('.ts-date-time-picker__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0][0]).toBe(null)
    expect(wrapper.emitted('change')?.[0][0]).toBe(null)
  })

  it('closes popper when clicking outside', async () => {
    const wrapper = mount(DateTimePicker)
    await wrapper.find('.ts-date-time-picker__wrapper').trigger('click')
    expect(wrapper.find('.ts-date-time-picker__popper').exists()).toBe(true)
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ts-date-time-picker__popper').exists()).toBe(false)
  })
})