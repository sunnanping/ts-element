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

  it('emits active-change when hovering a preset color', async () => {
    const wrapper = mount(ColorPicker)
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    await wrapper.find('.ts-color-picker__color-cell').trigger('mouseenter')
    expect(wrapper.emitted('active-change')).toBeTruthy()
  })

  it('handles hex input preview, commit and invalid fallback', async () => {
    const wrapper = mount(ColorPicker, { props: { modelValue: '#ff0000' } })
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    const hex = wrapper.find('.ts-color-picker__hex-field')

    await hex.setValue('#00ff00')
    expect(wrapper.emitted('active-change')).toBeTruthy()

    // Enter 提交
    await hex.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()

    // blur 提交无效值：格式无法解析时按原字符串回传
    await hex.setValue('not-a-color')
    await hex.trigger('blur')
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:modelValue')!.at(-1)![0]).toBe('not-a-color')
  })

  it('selects color from native input', async () => {
    const wrapper = mount(ColorPicker, { props: { modelValue: '#ff0000' } })
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    const native = wrapper.find('input[type="color"]')
    ;(native.element as HTMLInputElement).value = '#0000ff'
    await native.trigger('input')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
  })

  it('closes popper when clicking outside', async () => {
    const wrapper = mount(ColorPicker)
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    expect(wrapper.find('.ts-color-picker__popper').exists()).toBe(true)
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ts-color-picker__popper').exists()).toBe(false)
  })

  it('does not open popper when disabled', async () => {
    const wrapper = mount(ColorPicker, { props: { disabled: true } })
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    expect(wrapper.find('.ts-color-picker__popper').exists()).toBe(false)
  })

  it('renders the HSV area, hue slider and alpha slider', async () => {
    const wrapper = mount(ColorPicker, { props: { modelValue: '#ff0000', showAlpha: true } })
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    expect(wrapper.find('.ts-color-picker__sv').exists()).toBe(true)
    expect(wrapper.find('.ts-color-picker__slider--hue').exists()).toBe(true)
    expect(wrapper.find('.ts-color-picker__slider--alpha').exists()).toBe(true)
  })

  it('keeps HSV cursor in sync with the model value', async () => {
    const wrapper = mount(ColorPicker, { props: { modelValue: '#00ff00' } })
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    const cursor = wrapper.find('.ts-color-picker__sv-cursor')
    expect(cursor.attributes('style')).toContain('left: 100%')
    expect(cursor.attributes('style')).toContain('top: 0%')
  })

  it('updates hsv state when the hex input changes', async () => {
    const wrapper = mount(ColorPicker, { props: { modelValue: '#ff0000' } })
    await wrapper.find('.ts-color-picker__trigger').trigger('click')
    const hex = wrapper.find('.ts-color-picker__hex-field')
    await hex.setValue('#0000ff')
    await hex.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')!.at(-1)![0]).toBe('#0000ff')
    const cursor = wrapper.find('.ts-color-picker__sv-cursor')
    expect(cursor.attributes('style')).toContain('left: 100%')
  })

  it('supports format output for hsl/rgb', () => {
    const rgb = mount(ColorPicker, { props: { modelValue: '#ff0000', colorFormat: 'rgb' } })
    expect(rgb.find('.ts-color-picker__trigger').exists()).toBe(true)
    const hsl = mount(ColorPicker, { props: { modelValue: '#00ff00', colorFormat: 'hsl' } })
    expect(hsl.find('.ts-color-picker__trigger').exists()).toBe(true)
  })
})
