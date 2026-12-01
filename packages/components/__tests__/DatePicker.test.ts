import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { DatePicker } from '../src/date-picker/DatePicker'

describe('DatePicker', () => {
  it('renders wrapper text with modelValue', () => {
    const wrapper = mount(DatePicker, { props: { modelValue: '2025-06-15', type: 'date' } })
    expect(wrapper.text()).toContain('2025-06-15')
  })

  it('shows placeholder when no value', () => {
    const wrapper = mount(DatePicker)
    expect(wrapper.text()).toContain('请选择日期')
  })

  it('supports custom placeholder', () => {
    const wrapper = mount(DatePicker, { props: { placeholder: '选个日期吧' } })
    expect(wrapper.text()).toContain('选个日期吧')
  })

  it('supports month type', () => {
    const wrapper = mount(DatePicker, { props: { modelValue: '2025-06', type: 'month' } })
    expect(wrapper.text()).toContain('2025-06')
  })

  it('supports datetime type', () => {
    const wrapper = mount(DatePicker, { props: { modelValue: '2025-06-15 10:30:00', type: 'datetime' } })
    expect(wrapper.text()).toContain('2025-06-15')
  })

  it('supports year type', () => {
    const wrapper = mount(DatePicker, { props: { modelValue: '2025', type: 'year' } })
    expect(wrapper.text()).toContain('2025')
  })

  it('supports range (daterange) type', () => {
    const wrapper = mount(DatePicker, {
      props: {
        type: 'daterange',
        modelValue: ['2025-06-01', '2025-06-30'],
      },
    })
    expect(wrapper.text()).toContain('2025-06-01')
    expect(wrapper.text()).toContain('2025-06-30')
  })

  it('supports range placeholders', () => {
    const wrapper = mount(DatePicker, {
      props: { type: 'daterange', startPlaceholder: '开始', endPlaceholder: '结束' },
    })
    expect(wrapper.text()).toContain('开始')
    expect(wrapper.text()).toContain('结束')
  })

  it('supports disabled prop', () => {
    const wrapper = mount(DatePicker, { props: { disabled: true } })
    expect(wrapper.classes()).toContain('ts-date-picker--disabled')
  })

  it('supports size prop', () => {
    const wrapper = mount(DatePicker, { props: { size: 'small' } })
    expect(wrapper.classes()).toContain('ts-date-picker--small')
  })

  it('supports valueFormat', () => {
    const wrapper = mount(DatePicker, {
      props: { modelValue: '2025/06/15', valueFormat: 'YYYY/MM/DD' },
    })
    expect(wrapper.text()).toContain('2025/06/15')
  })

  it('opens popper on click', async () => {
    const wrapper = mount(DatePicker, {
      props: { modelValue: '2025-06-15' },
    })
    const display = wrapper.find('.ts-date-picker__wrapper')
    await display.trigger('click')
    expect(wrapper.emitted('visibleChange')).toBeTruthy()
    expect(wrapper.find('.ts-date-picker__popper').exists()).toBe(true)
  })

  it('does not open popper when disabled', async () => {
    const wrapper = mount(DatePicker, { props: { disabled: true } })
    const display = wrapper.find('.ts-date-picker__wrapper')
    await display.trigger('click')
    expect(wrapper.find('.ts-date-picker__popper').exists()).toBe(false)
  })

  it('supports shortcuts', async () => {
    const wrapper = mount(DatePicker, {
      props: {
        shortcuts: [
          { text: '今天', value: new Date(2025, 5, 15) },
          { text: '函数', value: () => new Date(2025, 5, 16) },
        ],
      },
    })
    const display = wrapper.find('.ts-date-picker__wrapper')
    await display.trigger('click')
    const shortcutEls = wrapper.findAll('.ts-date-picker__shortcut')
    expect(shortcutEls.length).toBe(2)
    expect(shortcutEls[0].text()).toBe('今天')
  })

  it('emits update:modelValue when picking date via input', async () => {
    const wrapper = mount(DatePicker, { props: { modelValue: '2025-06-15' } })
    const display = wrapper.find('.ts-date-picker__wrapper')
    await display.trigger('click')
    const input = wrapper.find('.ts-date-picker__native')
    ;(input.element as HTMLInputElement).value = '2025-07-20'
    await input.trigger('input')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('change')).toBeTruthy()
  })

  it('supports clearable clear', async () => {
    const wrapper = mount(DatePicker, {
      props: { modelValue: '2025-06-15', clearable: true },
    })
    const clearIcon = wrapper.find('.ts-date-picker__clear')
    if (clearIcon.exists()) {
      await clearIcon.trigger('click')
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    }
  })

  it('supports popperClass', async () => {
    const wrapper = mount(DatePicker, {
      props: { modelValue: '2025-06-15', popperClass: 'my-popper' },
    })
    const display = wrapper.find('.ts-date-picker__wrapper')
    await display.trigger('click')
    const popper = wrapper.find('.ts-date-picker__popper')
    expect(popper.classes()).toContain('my-popper')
  })

  it('picks a date via shortcut (single value)', async () => {
    const wrapper = mount(DatePicker, {
      props: {
        shortcuts: [{ text: '今天', value: () => new Date(2025, 5, 15) }],
      },
    })
    await wrapper.find('.ts-date-picker__wrapper').trigger('click')
    await wrapper.find('.ts-date-picker__shortcut').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')?.[0][0]).toBeInstanceOf(Date)
    expect(wrapper.find('.ts-date-picker__popper').exists()).toBe(false)
  })

  it('picks a range via shortcut', async () => {
    const wrapper = mount(DatePicker, {
      props: {
        type: 'daterange',
        shortcuts: [{ text: '本月', value: [new Date(2025, 5, 1), new Date(2025, 5, 30)] }],
      },
    })
    await wrapper.find('.ts-date-picker__wrapper').trigger('click')
    await wrapper.find('.ts-date-picker__shortcut').trigger('click')
    const emitted = wrapper.emitted('update:modelValue')?.[0][0] as Date[]
    expect(emitted[0]).toBeInstanceOf(Date)
    expect(emitted[1]).toBeInstanceOf(Date)
  })

  it('edits both range inputs', async () => {
    const wrapper = mount(DatePicker, {
      props: { type: 'daterange', modelValue: ['2025-06-01', '2025-06-30'] },
    })
    await wrapper.find('.ts-date-picker__wrapper').trigger('click')
    const inputs = wrapper.findAll('.ts-date-picker__native')
    expect(inputs.length).toBe(2)
    ;(inputs[0].element as HTMLInputElement).value = '2025-07-01'
    await inputs[0].trigger('input')
    ;(inputs[1].element as HTMLInputElement).value = '2025-07-31'
    await inputs[1].trigger('input')
    expect(wrapper.emitted('update:modelValue')!.length).toBeGreaterThanOrEqual(2)
  })

  it('clears a range value', async () => {
    const wrapper = mount(DatePicker, {
      props: { type: 'daterange', modelValue: ['2025-06-01', '2025-06-30'], clearable: true },
    })
    await wrapper.find('.ts-date-picker__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[null, null]])
    expect(wrapper.emitted('change')?.[0]).toEqual([[null, null]])
  })

  it('closes popper when clicking outside', async () => {
    const wrapper = mount(DatePicker, { props: { modelValue: '2025-06-15' } })
    await wrapper.find('.ts-date-picker__wrapper').trigger('click')
    expect(wrapper.find('.ts-date-picker__popper').exists()).toBe(true)
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ts-date-picker__popper').exists()).toBe(false)
  })
})
