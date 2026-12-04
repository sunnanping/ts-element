import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { TimePicker } from '../src/time-picker/TimePicker'

const openPanel = async (wrapper: ReturnType<typeof mount>) => {
  await wrapper.find('.ts-time-picker__trigger').trigger('click')
}

describe('TimePicker', () => {
  it('renders a readonly trigger input and clock icon', () => {
    const wrapper = mount(TimePicker)
    const input = wrapper.find('.ts-time-picker__input')
    expect(input.exists()).toBe(true)
    expect(input.attributes('readonly')).toBeDefined()
    expect(wrapper.find('.ts-time-picker__clock-icon').exists()).toBe(true)
  })

  it('opens the panel on trigger click', async () => {
    const wrapper = mount(TimePicker)
    expect(wrapper.find('.ts-time-picker__panel').exists()).toBe(false)
    await openPanel(wrapper)
    expect(wrapper.find('.ts-time-picker__panel').exists()).toBe(true)
  })

  it('renders 24 hour options in the first column', async () => {
    const wrapper = mount(TimePicker)
    await openPanel(wrapper)
    const columns = wrapper.findAll('.ts-time-picker__column')
    expect(columns).toHaveLength(3)
    expect(columns[0].findAll('.ts-time-picker__item')).toHaveLength(24)
    expect(columns[1].findAll('.ts-time-picker__item')).toHaveLength(60)
    expect(columns[2].findAll('.ts-time-picker__item')).toHaveLength(60)
  })

  it('updates modelValue immediately when an item is clicked', async () => {
    const wrapper = mount(TimePicker)
    await openPanel(wrapper)
    const hourColumn = wrapper.findAll('.ts-time-picker__column')[0]
    await hourColumn.findAll('.ts-time-picker__item')[5].trigger('click')
    const emitted = wrapper.emitted('update:modelValue')
    expect(emitted).toBeTruthy()
    expect(emitted!.at(-1)![0]).toBe('05:00:00')
    expect(wrapper.emitted('change')!.at(-1)![0]).toBe('05:00:00')
  })

  it('supports arrow keys to change value and switch columns', async () => {
    const wrapper = mount(TimePicker, { props: { modelValue: '10:20:30' } })
    await openPanel(wrapper)
    const panel = wrapper.find('.ts-time-picker__panel')

    await panel.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('update:modelValue')!.at(-1)![0]).toBe('09:20:30')

    await panel.trigger('keydown', { key: 'ArrowRight' })
    await panel.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('update:modelValue')!.at(-1)![0]).toBe('09:21:30')
  })

  it('closes the panel when pressing Escape', async () => {
    const wrapper = mount(TimePicker)
    await openPanel(wrapper)
    await wrapper.find('.ts-time-picker__panel').trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('.ts-time-picker__panel').exists()).toBe(false)
  })

  it('hides the seconds column when format has no seconds', async () => {
    const wrapper = mount(TimePicker, { props: { format: 'HH:mm' } })
    await openPanel(wrapper)
    expect(wrapper.findAll('.ts-time-picker__column')).toHaveLength(2)
  })

  it('clears the value with the clear button', async () => {
    const wrapper = mount(TimePicker, { props: { modelValue: '10:20:30' } })
    await wrapper.find('.ts-time-picker__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')!.at(-1)![0]).toBe('')
  })

  it('falls back to the native input when native is true', () => {
    const wrapper = mount(TimePicker, { props: { native: true } })
    expect(wrapper.find('input[type="time"]').exists()).toBe(true)
    expect(wrapper.find('.ts-time-picker__trigger').exists()).toBe(false)
  })
})