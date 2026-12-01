import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { TimeSelect } from '../src/time-select/TimeSelect'

describe('TimeSelect', () => {
  it('renders placeholder when no value', () => {
    const wrapper = mount(TimeSelect)
    expect(wrapper.find('.ts-time-select__selected').text()).toBe('请选择时间')
  })

  it('displays modelValue', () => {
    const wrapper = mount(TimeSelect, { props: { modelValue: '10:30' } })
    expect(wrapper.find('.ts-time-select__selected').text()).toBe('10:30')
  })

  it('opens popper on click', async () => {
    const wrapper = mount(TimeSelect)
    await wrapper.find('.ts-time-select__wrapper').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-time-select__popper').exists()).toBe(true)
    expect(wrapper.classes()).toContain('ts-time-select--focus')
  })

  it('generates options from start/step/end', async () => {
    const wrapper = mount(TimeSelect, {
      props: { start: '10:00', step: '01:00', end: '12:00' },
    })
    await wrapper.find('.ts-time-select__wrapper').trigger('click')
    await nextTick()
    const options = wrapper.findAll('.ts-time-select__option')
    expect(options.map((o) => o.text())).toEqual(['10:00', '11:00', '12:00'])
  })

  it('emits update:modelValue and change on select', async () => {
    const wrapper = mount(TimeSelect, { props: { start: '10:00', step: '01:00', end: '12:00' } })
    await wrapper.find('.ts-time-select__wrapper').trigger('click')
    await nextTick()
    await wrapper.findAll('.ts-time-select__option')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['11:00'])
    expect(wrapper.emitted('change')![0]).toEqual(['11:00'])
  })

  it('marks active option', async () => {
    const wrapper = mount(TimeSelect, {
      props: { modelValue: '11:00', start: '10:00', step: '01:00', end: '12:00' },
    })
    await wrapper.find('.ts-time-select__wrapper').trigger('click')
    await nextTick()
    const active = wrapper.find('.ts-time-select__option.is-active')
    expect(active.exists()).toBe(true)
    expect(active.text()).toBe('11:00')
  })

  it('emits null on clear', async () => {
    const wrapper = mount(TimeSelect, { props: { modelValue: '11:00', clearable: true } })
    await wrapper.find('.ts-time-select__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([null])
    expect(wrapper.emitted('change')![0]).toEqual([null])
  })

  it('closes popper after selecting option', async () => {
    const wrapper = mount(TimeSelect, { props: { start: '10:00', step: '01:00', end: '12:00' } })
    await wrapper.find('.ts-time-select__wrapper').trigger('click')
    await nextTick()
    await wrapper.findAll('.ts-time-select__option')[0].trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-time-select__popper').exists()).toBe(false)
  })

  it('does not open when disabled', async () => {
    const wrapper = mount(TimeSelect, { props: { disabled: true } })
    await wrapper.find('.ts-time-select__wrapper').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-time-select__popper').exists()).toBe(false)
    expect(wrapper.classes()).toContain('ts-time-select--disabled')
  })
})