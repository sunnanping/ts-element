import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createApp, defineComponent } from 'vue'
import {
  DatePickerPanel,
  installDatePickerPanel,
} from '../src/date-picker-panel/DatePickerPanel'

function title(wrapper: ReturnType<typeof mount>) {
  return wrapper.find('.ts-dp-panel__title').text()
}

describe('DatePickerPanel', () => {
  it('renders header, weekdays and 42 cells', () => {
    const wrapper = mount(DatePickerPanel, { props: { modelValue: '2024-05-15' } })
    expect(title(wrapper)).toBe('2024 年 5 月')
    expect(wrapper.findAll('.ts-dp-panel__weekday')).toHaveLength(7)
    expect(wrapper.findAll('.ts-dp-panel__cell')).toHaveLength(42)
    expect(wrapper.find('.is-selected').exists()).toBe(true)
  })

  it('accepts Date model values', () => {
    const wrapper = mount(DatePickerPanel, { props: { modelValue: new Date(2023, 0, 20) } })
    expect(title(wrapper)).toBe('2023 年 1 月')
  })

  it('falls back to today for empty model values', () => {
    const wrapper = mount(DatePickerPanel, { props: { modelValue: '' } })
    expect(wrapper.findAll('.ts-dp-panel__cell')).toHaveLength(42)
  })

  it('supports a Monday-first week', () => {
    const wrapper = mount(DatePickerPanel, { props: { modelValue: '2024-05-15', firstDayOfWeek: 1 } })
    expect(wrapper.findAll('.ts-dp-panel__weekday')[0].text()).toBe('一')
  })

  it('navigates months', async () => {
    const wrapper = mount(DatePickerPanel, { props: { modelValue: '2024-05-15' } })
    await wrapper.find('.ts-dp-panel__prev').trigger('click')
    expect(title(wrapper)).toBe('2024 年 4 月')
    await wrapper.find('.ts-dp-panel__next').trigger('click')
    await wrapper.find('.ts-dp-panel__next').trigger('click')
    expect(title(wrapper)).toBe('2024 年 6 月')
  })

  it('emits on date selection', async () => {
    const wrapper = mount(DatePickerPanel, { props: { modelValue: '2024-05-15' } })
    await wrapper.findAll('.ts-dp-panel__cell')[10].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('change')).toBeTruthy()
  })

  it('respects disabledDate', async () => {
    const wrapper = mount(DatePickerPanel, {
      props: { modelValue: '2024-05-15', disabledDate: () => true },
    })
    expect(wrapper.findAll('.is-disabled')).toHaveLength(42)
    await wrapper.findAll('.ts-dp-panel__cell')[10].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('selects today from the footer', async () => {
    const wrapper = mount(DatePickerPanel, { props: { modelValue: '2024-05-15' } })
    await wrapper.find('.ts-dp-panel__today-btn').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
  })

  it('updates the view when modelValue changes', async () => {
    const wrapper = mount(DatePickerPanel, { props: { modelValue: '2024-05-15' } })
    await wrapper.setProps({ modelValue: '2022-11-01' })
    expect(title(wrapper)).toBe('2022 年 11 月')

    // falsy changes are ignored
    await wrapper.setProps({ modelValue: '' })
    expect(title(wrapper)).toBe('2022 年 11 月')
  })

  it('installs on an app', () => {
    const app = createApp(defineComponent({ render: () => null }))
    installDatePickerPanel(app)
    expect(app._context.components.TsDatePickerPanel).toBeTruthy()
  })
})