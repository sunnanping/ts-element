import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ColorPicker, PRESET_COLORS } from '../src/color-picker/ColorPicker'

describe('ColorPicker', () => {
  it('renders trigger button', () => {
    const wrapper = mount(ColorPicker)
    expect(wrapper.find('.ts-color-picker__trigger').exists()).toBe(true)
  })

  it('applies disabled class', () => {
    const wrapper = mount(ColorPicker, { props: { disabled: true } })
    expect(wrapper.classes()).toContain('ts-color-picker--disabled')
  })

  it('toggles popper on trigger click', async () => {
    const wrapper = mount(ColorPicker)
    expect(wrapper.find('.ts-color-picker__popper').exists()).toBe(false)
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    expect(wrapper.find('.ts-color-picker__popper').exists()).toBe(true)
  })

  it('renders preset colors grid', async () => {
    const wrapper = mount(ColorPicker)
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    const cells = wrapper.findAll('.ts-color-picker__color-cell')
    expect(cells.length).toBeGreaterThanOrEqual(10)
  })

  it('renders native color input', async () => {
    const wrapper = mount(ColorPicker)
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    expect(wrapper.find('input[type="color"]').exists()).toBe(true)
  })

  it('emits update:modelValue when preset color is clicked', async () => {
    const wrapper = mount(ColorPicker)
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    const cell = wrapper.find('.ts-color-picker__color-cell')
    await cell.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('change')).toBeTruthy()
  })
})
