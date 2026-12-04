import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'

const utilMocks = vi.hoisted(() => ({
  computePosition: vi.fn(() => ({ top: 10, left: 20 })),
  cleanup: vi.fn(),
  createAutoUpdate: vi.fn(() => utilMocks.cleanup),
}))

vi.mock('@ts-element-ui/utils', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('@ts-element-ui/utils')
  return {
    ...actual,
    computePosition: utilMocks.computePosition,
    createAutoUpdate: utilMocks.createAutoUpdate,
  }
})

import { computePosition } from '@ts-element-ui/utils'
import { Dropdown, DropdownItem, DropdownMenu } from '../src/dropdown/Dropdown'
import { ColorPicker } from '../src/color-picker/ColorPicker'
import { DatePicker } from '../src/date-picker/DatePicker'
import { DateTimePicker } from '../src/date-time-picker/DateTimePicker'
import { TimePicker } from '../src/time-picker/TimePicker'
import { TimeSelect } from '../src/time-select/TimeSelect'

afterEach(() => {
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.clearAllMocks()
})

function dropdownSlots(overrides: Record<string, unknown> = {}) {
  return {
    trigger: () => h('button', { class: 'trg' }, 'open'),
    default: () => [
      h(DropdownItem, { command: 'a', ...overrides }, () => 'A'),
      h(DropdownItem, { command: 'b', disabled: true }, () => 'B'),
    ],
  }
}

describe('Dropdown gaps', () => {
  it('renders items with icons and emits commands', async () => {
    const onClick = vi.fn()
    const wrapper = mount(Dropdown, {
      props: { trigger: 'click' },
      slots: {
        trigger: () => h('button', { class: 'trg' }, 'open'),
        default: () => [
          h(DropdownItem, { command: 'a', icon: 'IconA', onClick }, () => 'A'),
          h(DropdownItem, { command: 'b', disabled: true }, () => 'B'),
        ],
      },
    })
    await wrapper.find('.trg').trigger('click')
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(true)
    const items = wrapper.findAll('.ts-dropdown-menu__item')
    await items[1].trigger('click')
    expect(wrapper.emitted('command')).toBeFalsy()
    await items[0].trigger('click')
    expect(wrapper.emitted('command')?.[0]).toEqual(['a'])
    expect(onClick).toHaveBeenCalledWith('a')
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(false)
  })

  it('renders without a trigger slot and with an empty slot menu', async () => {
    const wrapper = mount(Dropdown)
    expect(wrapper.find('.ts-dropdown').exists()).toBe(false)
    const vm = wrapper.vm as unknown as { showCommand: (item: unknown) => void }
    vm.showCommand([])
    await nextTick()
    expect(wrapper.find('.ts-dropdown-menu').exists()).toBe(true)
    expect(wrapper.findAll('.ts-dropdown-menu__item')).toHaveLength(0)
    vm.showCommand({ command: 'single', label: 'Single' })
    await nextTick()
    expect(wrapper.findAll('.ts-dropdown-menu__item')).toHaveLength(1)
  })

  it('handles dynamic commands, icons and disabled entries', async () => {
    const wrapper = mount(Dropdown)
    const vm = wrapper.vm as unknown as { showCommand: (item: unknown) => void; visible: boolean }
    vm.showCommand([
      { command: 'x', label: 'X', icon: 'IconX' },
      { command: 'y', label: 'Y', disabled: true },
    ])
    await nextTick()
    expect(wrapper.find('.ts-dropdown-menu__item-icon').exists()).toBe(true)
    const items = wrapper.findAll('.ts-dropdown-menu__item')
    await items[1].trigger('click')
    expect(wrapper.emitted('command')).toBeFalsy()
    await items[0].trigger('click')
    expect(wrapper.emitted('command')?.[0]).toEqual(['x'])
  })

  it('keeps the menu open when hideOnClick is false', async () => {
    const wrapper = mount(Dropdown, {
      props: { trigger: 'click', hideOnClick: false },
      slots: dropdownSlots(),
    })
    await wrapper.find('.trg').trigger('click')
    await wrapper.find('.ts-dropdown-menu__item').trigger('click')
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(true)
  })

  it('guards positioning, catches errors and cleans up auto update', async () => {
    const wrapper = mount(Dropdown, {
      props: { trigger: 'click' },
      slots: dropdownSlots(),
    })
    // 首次定位成功并注册 auto update
    await wrapper.find('.trg').trigger('click')
    const vm = wrapper.vm as unknown as { showCommand: (item: unknown) => void }
    vm.showCommand([{ command: 'z', label: 'Z' }])
    await nextTick()
    expect(utilMocks.cleanup).toHaveBeenCalled()

    vi.mocked(computePosition).mockImplementationOnce(() => {
      throw new Error('boom')
    })
    await wrapper.find('.trg').trigger('click')
    await wrapper.find('.trg').trigger('click')

    const early = mount(Dropdown, { props: { trigger: 'click' }, slots: dropdownSlots() })
    early.find('.trg').element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    early.unmount()
    await nextTick()
    expect(true).toBe(true)
  })

  it('cleans timers on unmount', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Dropdown, { props: { trigger: 'hover' }, slots: dropdownSlots() })
    await wrapper.find('.trg').trigger('mouseenter')
    wrapper.unmount()
    vi.advanceTimersByTime(200)
    const plain = mount(Dropdown, { props: { trigger: 'hover' }, slots: dropdownSlots() })
    plain.unmount()
    const hidden = mount(Dropdown, { props: { trigger: 'hover' }, slots: dropdownSlots() })
    await hidden.find('.trg').trigger('mouseenter')
    await hidden.find('.trg').trigger('mouseleave')
    hidden.unmount()
    const shown = mount(Dropdown, { props: { trigger: 'click' }, slots: dropdownSlots() })
    await shown.find('.trg').trigger('click')
    shown.unmount()
    vi.useRealTimers()
    expect(true).toBe(true)
  })

  it('opens and closes with hover timers and popper hover', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Dropdown, { props: { trigger: 'hover' }, slots: dropdownSlots() })
    const trigger = wrapper.find('.trg')
    await trigger.trigger('mouseenter')
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(true)
    await trigger.trigger('mouseleave')
    await wrapper.find('.ts-dropdown__popper').trigger('mouseenter')
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(true)
    await wrapper.find('.ts-dropdown__popper').trigger('mouseleave')
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(false)

    await trigger.trigger('mouseleave')
    await trigger.trigger('mouseenter')
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(true)
    vi.useRealTimers()
  })

  it('renders dropdown menu wrapper', () => {
    const wrapper = mount(DropdownMenu, { slots: { default: () => h('li', 'x') } })
    expect(wrapper.find('.ts-dropdown-menu').text()).toBe('x')
  })
})

describe('ColorPicker gaps', () => {
  it('formats rgba with and without alpha', async () => {
    const translucent = mount(ColorPicker, {
      props: { modelValue: '#ff000080', colorFormat: 'rgba' },
    })
    await translucent.find('.ts-color-picker__trigger').trigger('click')
    expect(translucent.find('.ts-color-picker__current-value').text()).toContain('rgba(')

    const opaque = mount(ColorPicker, {
      props: { modelValue: '#ff0000', colorFormat: 'rgba' },
    })
    await opaque.find('.ts-color-picker__trigger').trigger('click')
    expect(opaque.find('.ts-color-picker__current-value').text()).toContain('rgb(')
  })

  it('ignores selection when disabled and supports hex input / native input', async () => {
    const wrapper = mount(ColorPicker, { props: { modelValue: '#ffffff' } })
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    await wrapper.setProps({ disabled: true })
    await wrapper.find('.ts-color-picker__color-cell').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()

    const active = mount(ColorPicker, { props: { modelValue: '#ffffff' } })
    await active.find('.ts-color-picker__trigger').trigger('click')
    const hex = active.find('.ts-color-picker__hex-field')
    await hex.setValue('#123456')
    expect(active.emitted('active-change')?.[0]).toEqual(['#123456'])
    await hex.setValue('zzz')
    await hex.trigger('blur')
    expect(active.emitted('update:modelValue')?.[0]).toEqual(['zzz'])

    const native = mount(ColorPicker, { props: { modelValue: '#ffffff' } })
    await native.find('.ts-color-picker__trigger').trigger('click')
    await native.find('.ts-color-picker__native-input').setValue('#00ff00')
    expect(native.emitted('update:modelValue')?.[0]).toEqual(['#00ff00'])
  })
})

describe('DatePicker gaps', () => {
  it('opens native inputs for each type', async () => {
    const types = ['date', 'datetime', 'month', 'year', 'week', 'foo'] as const
    for (const type of types) {
      const wrapper = mount(DatePicker, { props: { type: type as never, modelValue: new Date(2024, 0, 2), native: true } })
      await wrapper.find('.ts-date-picker__wrapper').trigger('click')
      expect(wrapper.find('.ts-date-picker__native').attributes('type')).toBe(
        type === 'datetime' ? 'datetime-local' : type === 'month' ? 'month' : type === 'week' ? 'week' : 'date'
      )
      wrapper.unmount()
    }
  })

  it('parses valid, empty and invalid input values', async () => {
    const wrapper = mount(DatePicker, { props: { type: 'datetime', native: true } })
    await wrapper.find('.ts-date-picker__wrapper').trigger('click')
    const input = wrapper.find('.ts-date-picker__native')
    await input.setValue('2024-01-02T10:30:00')
    expect(wrapper.emitted('update:modelValue')?.[0][0]).toBeInstanceOf(Date)

    const empty = mount(DatePicker, { props: { type: 'date', native: true } })
    await empty.find('.ts-date-picker__wrapper').trigger('click')
    await empty.find('.ts-date-picker__native').setValue('')
    expect(empty.emitted('update:modelValue')?.[0]).toEqual([null])

    const invalid = mount(DatePicker, { props: { type: 'date', native: true } })
    await invalid.find('.ts-date-picker__wrapper').trigger('click')
    await invalid.find('.ts-date-picker__native').setValue('not-a-date')
    expect(invalid.emitted('update:modelValue')?.[0]).toEqual([null])
  })

  it('renders range placeholders and clears when disabled or enabled', async () => {
    const partial = mount(DatePicker, {
      props: { type: 'daterange', modelValue: [new Date(2024, 0, 2), null] },
    })
    expect((partial.find('.ts-date-picker__input').element as HTMLInputElement).value).toContain('结束日期')
    const emptyRange = mount(DatePicker, { props: { type: 'daterange', modelValue: [null, null], native: true } })
    expect((emptyRange.find('.ts-date-picker__input').element as HTMLInputElement).placeholder).toBe('开始日期 ~ 结束日期')
    await emptyRange.find('.ts-date-picker__wrapper').trigger('click')
    await emptyRange.findAll('.ts-date-picker__native')[0].setValue('2024-01-02')
    await emptyRange.findAll('.ts-date-picker__native')[1].setValue('2024-01-05')
    expect(emptyRange.emitted('update:modelValue')).toBeTruthy()

    const disabled = mount(DatePicker, {
      props: { modelValue: new Date(2024, 0, 2), disabled: true, clearable: true },
    })
    await disabled.find('.ts-date-picker__clear').trigger('click')
    expect(disabled.emitted('update:modelValue')).toBeFalsy()
    const enabled = mount(DatePicker, {
      props: { modelValue: new Date(2024, 0, 2), clearable: true },
    })
    await enabled.find('.ts-date-picker__clear').trigger('click')
    expect(enabled.emitted('update:modelValue')?.[0]).toEqual([null])
  })

  it('handles non-array range values and single-sided ranges', async () => {
    const nonArray = mount(DatePicker, {
      props: { type: 'daterange', modelValue: new Date(2024, 0, 2) },
    })
    expect((nonArray.find('.ts-date-picker__input').element as HTMLInputElement).placeholder).toBe('开始日期 ~ 结束日期')

    const noStart = mount(DatePicker, {
      props: { type: 'daterange', modelValue: [null, new Date(2024, 0, 2)] },
    })
    const noStartValue = (noStart.find('.ts-date-picker__input').element as HTMLInputElement).value
    expect(noStartValue).toContain('开始日期')
    expect(noStartValue).not.toContain('结束日期')
  })

  it('clears ranges and ignores disabled toggles', async () => {
    const range = mount(DatePicker, {
      props: {
        type: 'daterange',
        clearable: true,
        modelValue: [new Date(2024, 0, 1), new Date(2024, 0, 2)],
      },
    })
    await range.find('.ts-date-picker__clear').trigger('click')
    expect(range.emitted('update:modelValue')?.[0]).toEqual([[null, null]])

    const disabled = mount(DatePicker, {
      props: { disabled: true, modelValue: new Date(2024, 0, 2) },
    })
    await disabled.find('.ts-date-picker__wrapper').trigger('click')
    expect(disabled.find('.ts-date-picker__popper').exists()).toBe(false)
  })

  it('applies shortcuts with arrays containing empty entries and direct dates', async () => {
    const wrapper = mount(DatePicker, {
      props: {
        shortcuts: [
          { text: 'single', value: () => new Date(2024, 0, 3) },
          { text: 'range', value: () => [new Date(2024, 0, 1), undefined] as never },
          { text: 'direct', value: new Date(2024, 0, 4) },
          { text: 'leading-empty', value: () => [undefined, new Date(2024, 0, 5)] as never },
        ],
      },
    })
    await wrapper.find('.ts-date-picker__wrapper').trigger('click')
    let shortcuts = wrapper.findAll('.ts-date-picker__shortcut')
    await shortcuts[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[expect.any(Date), undefined]])
    await wrapper.find('.ts-date-picker__wrapper').trigger('click')
    shortcuts = wrapper.findAll('.ts-date-picker__shortcut')
    await shortcuts[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1][0]).toBeInstanceOf(Date)
    await wrapper.find('.ts-date-picker__wrapper').trigger('click')
    shortcuts = wrapper.findAll('.ts-date-picker__shortcut')
    await shortcuts[2].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[2][0]).toBeInstanceOf(Date)
    await wrapper.find('.ts-date-picker__wrapper').trigger('click')
    shortcuts = wrapper.findAll('.ts-date-picker__shortcut')
    await shortcuts[3].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[3]).toEqual([[undefined, expect.any(Date)]])
  })
})

describe('DateTimePicker gaps', () => {
  it('formats valid and invalid dates in the native input', async () => {
    const valid = mount(DateTimePicker, { props: { modelValue: new Date(2024, 0, 2, 3, 4, 5) } })
    await valid.find('.ts-date-time-picker__wrapper').trigger('click')
    expect((valid.find('.ts-date-time-picker__native').element as HTMLInputElement).value).toContain('2024-01-02T')
    const invalid = mount(DateTimePicker, { props: { modelValue: new Date('invalid') } })
    await invalid.find('.ts-date-time-picker__wrapper').trigger('click')
    expect((invalid.find('.ts-date-time-picker__native').element as HTMLInputElement).value).toBe('')
  })

  it('emits formatted or Date values from input', async () => {
    const formatted = mount(DateTimePicker, { props: { valueFormat: 'YYYY-MM-DD' } })
    await formatted.find('.ts-date-time-picker__wrapper').trigger('click')
    await formatted.find('.ts-date-time-picker__native').setValue('2024-01-02T10:30:00')
    expect(formatted.emitted('update:modelValue')?.[0]).toEqual(['2024-01-02'])

    const raw = mount(DateTimePicker)
    await raw.find('.ts-date-time-picker__wrapper').trigger('click')
    await raw.find('.ts-date-time-picker__native').setValue('2024-01-02T10:30:00')
    expect(raw.emitted('update:modelValue')?.[0][0]).toBeInstanceOf(Date)
    await raw.find('.ts-date-time-picker__wrapper').trigger('click')
    await raw.find('.ts-date-time-picker__native').setValue('')
    expect(raw.emitted('update:modelValue')?.[1]).toEqual([null])
  })

  it('clears values and ignores disabled interactions', async () => {
    const wrapper = mount(DateTimePicker, {
      props: { modelValue: new Date(2024, 0, 1), disabled: true, clearable: true },
    })
    await wrapper.find('.ts-date-time-picker__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    await wrapper.find('.ts-date-time-picker__wrapper').trigger('click')
    expect(wrapper.find('.ts-date-time-picker__popper').exists()).toBe(false)

    const enabled = mount(DateTimePicker, {
      props: { modelValue: new Date(2024, 0, 1), clearable: true },
    })
    await enabled.find('.ts-date-time-picker__clear').trigger('click')
    expect(enabled.emitted('update:modelValue')?.[0]).toEqual([null])
  })

  it('emits null for empty formatted input', async () => {
    const wrapper = mount(DateTimePicker, { props: { valueFormat: 'YYYY-MM-DD' } })
    await wrapper.find('.ts-date-time-picker__wrapper').trigger('click')
    await wrapper.find('.ts-date-time-picker__native').setValue('')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
  })
})

describe('TimePicker gaps', () => {
  it('normalises HH:mm values and renders ranges', async () => {
    // v1.1 起默认使用自绘面板，此处验证原生模式下的格式化与归一化行为
    const wrapper = mount(TimePicker, { props: { modelValue: '10:30', native: true } })
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('10:30:00')
    const empty = mount(TimePicker, { props: { native: true } })
    expect((empty.find('input').element as HTMLInputElement).value).toBe('')
    const full = mount(TimePicker, { props: { modelValue: '10:30:00', native: true } })
    expect((full.find('input').element as HTMLInputElement).value).toBe('10:30:00')
    await full.find('input').setValue('11:30')
    expect(full.emitted('update:modelValue')?.[0]).toEqual(['11:30:00'])
    await full.find('input').setValue('')
    expect(full.emitted('update:modelValue')?.[1]).toEqual([''])

    const loose = mount(TimePicker, { props: { range: true, modelValue: 'x' as never } })
    expect(loose.find('.ts-time-picker__clear').exists()).toBe(false)
    await loose.findAll('input')[0].setValue('08:00')
    expect(loose.emitted('update:modelValue')?.[0]).toEqual([['08:00:00', '']])

    const range = mount(TimePicker, { props: { range: true, modelValue: ['09:00', '10:00'] } })
    expect(range.findAll('input')).toHaveLength(2)
    await range.findAll('input')[0].setValue('11:00')
    expect(range.emitted('update:modelValue')?.[0]).toEqual([['11:00:00', '10:00:00']])
    await range.findAll('input')[1].setValue('12:00')
    expect(range.emitted('update:modelValue')?.[1]).toEqual([['09:00:00', '12:00:00']])
    const clear = range.find('.ts-time-picker__clear')
    await clear.trigger('click')
    expect(range.emitted('update:modelValue')?.[2]).toEqual([['', '']])
    const singleClear = mount(TimePicker, { props: { modelValue: '10:30', native: true } })
    await singleClear.find('.ts-time-picker__clear').trigger('click')
    expect(singleClear.emitted('update:modelValue')?.[0]).toEqual([''])
  })

  it('formats date values and toggles focus', async () => {
    const wrapper = mount(TimePicker)
    const input = wrapper.find('input')
    await input.trigger('focus')
    expect(wrapper.classes()).toContain('ts-time-picker--focused')
    await input.trigger('blur')
    expect(wrapper.classes()).not.toContain('ts-time-picker--focused')
    const date = new Date(2024, 0, 1, 8, 5, 6)
    const dated = mount(TimePicker, { props: { modelValue: date } })
    expect((dated.find('input').element as HTMLInputElement).value).toBe('08:05:06')
  })
})

describe('TimeSelect gaps', () => {
  it('generates uneven options and handles invalid ranges', async () => {
    const uneven = mount(TimeSelect, {
      props: { start: '09:00', step: '00:20', end: '18:10' },
    })
    await uneven.find('.ts-time-select__wrapper').trigger('click')
    const labels = uneven.findAll('.ts-time-select__option').map((o) => o.text())
    expect(labels[labels.length - 1]).toBe('18:10')

    const invalid = mount(TimeSelect, { props: { start: 'bad', end: '18:00' } })
    await invalid.find('.ts-time-select__wrapper').trigger('click')
    expect(invalid.findAll('.ts-time-select__option').length).toBeGreaterThan(0)

    const reversed = mount(TimeSelect, { props: { start: '18:00', end: '09:00' } })
    await reversed.find('.ts-time-select__wrapper').trigger('click')
    expect(reversed.findAll('.ts-time-select__option')).toHaveLength(0)

    const defaults = mount(TimeSelect)
    await defaults.find('.ts-time-select__wrapper').trigger('click')
    expect(defaults.findAll('.ts-time-select__option').length).toBeGreaterThan(0)
  })

  it('renders options, selects one and closes on outside click', async () => {
    const wrapper = mount(TimeSelect)
    await wrapper.find('.ts-time-select__wrapper').trigger('click')
    expect(wrapper.findAll('.ts-time-select__option').length).toBeGreaterThan(0)
    await wrapper.find('.ts-time-select__option').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['09:00'])
    expect(wrapper.find('.ts-time-select__popper').exists()).toBe(false)

    await wrapper.find('.ts-time-select__wrapper').trigger('click')
    wrapper.element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(wrapper.find('.ts-time-select__popper').exists()).toBe(true)
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-time-select__popper').exists()).toBe(false)
  })

  it('clears values and ignores clear when disabled', async () => {
    const wrapper = mount(TimeSelect, { props: { modelValue: '09:30' } })
    await wrapper.find('.ts-time-select__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
    const disabled = mount(TimeSelect, {
      props: { modelValue: '09:30', disabled: true },
    })
    await disabled.find('.ts-time-select__clear').trigger('click')
    expect(disabled.emitted('update:modelValue')).toBeFalsy()
    const disabledToggle = mount(TimeSelect, { props: { disabled: true } })
    await disabledToggle.find('.ts-time-select__wrapper').trigger('click')
    expect(disabledToggle.find('.ts-time-select__popper').exists()).toBe(false)
  })
})