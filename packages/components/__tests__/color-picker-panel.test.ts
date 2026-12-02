import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import {
  ColorPickerPanel,
  installColorPickerPanel,
  PANEL_PRESET_COLORS,
} from '../src/color-picker-panel/ColorPickerPanel'
import { createApp, defineComponent } from 'vue'

describe('ColorPickerPanel', () => {
  it('renders the native input and preset grid', () => {
    const wrapper = mount(ColorPickerPanel)
    expect(wrapper.find('input[type="color"]').exists()).toBe(true)
    expect(wrapper.findAll('.ts-color-picker-panel__cell')).toHaveLength(
      PANEL_PRESET_COLORS.length
    )
    expect(wrapper.find('.ts-color-picker-panel__current').text()).toBe('#ffffff')
  })

  it('normalises the model value and marks the active preset', () => {
    const wrapper = mount(ColorPickerPanel, { props: { modelValue: '#ff4d4f' } })
    expect(wrapper.find('.ts-color-picker-panel__current').text()).toBe('#ff4d4f')
    expect(wrapper.find('.is-active').exists()).toBe(true)
  })

  it('falls back to the raw value when it cannot be parsed', () => {
    const wrapper = mount(ColorPickerPanel, { props: { modelValue: 'not-a-color' } })
    expect(wrapper.find('.ts-color-picker-panel__current').text()).toBe('not-a-color')
  })

  it('ignores an empty model value in the watcher', async () => {
    const wrapper = mount(ColorPickerPanel, { props: { modelValue: '#ff4d4f' } })
    await wrapper.setProps({ modelValue: '' })
    // empty value leaves the last colour untouched
    expect(wrapper.find('.ts-color-picker-panel__current').text()).toBe('#ff4d4f')
  })

  it('hides presets when requested or the list is empty', () => {
    expect(
      mount(ColorPickerPanel, { props: { showPresets: false } })
        .findAll('.ts-color-picker-panel__cell')
    ).toHaveLength(0)
    expect(
      mount(ColorPickerPanel, { props: { presetColors: [] } })
        .findAll('.ts-color-picker-panel__cell')
    ).toHaveLength(0)
  })

  it('emits on preset click', async () => {
    const wrapper = mount(ColorPickerPanel)
    await wrapper.findAll('.ts-color-picker-panel__cell')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['#ff7a45'])
    expect(wrapper.emitted('change')![0]).toEqual(['#ff7a45'])
  })

  it('emits on native input', async () => {
    const wrapper = mount(ColorPickerPanel)
    const input = wrapper.find('input[type="color"]')
    await input.setValue('#123456')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['#123456'])
  })

  it('installs on an app', () => {
    const app = createApp(defineComponent({ render: () => null }))
    installColorPickerPanel(app)
    expect(app._context.components.TsColorPickerPanel).toBeTruthy()
  })
})