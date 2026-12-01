import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { InputNumber } from '../src/input-number/InputNumber'

describe('InputNumber', () => {
  it('renders root container and input', () => {
    const wrapper = mount(InputNumber)
    expect(wrapper.classes()).toContain('ts-input-number')
    expect(wrapper.find('.ts-input-number__input').exists()).toBe(true)
  })

  it('displays modelValue in input', () => {
    const wrapper = mount(InputNumber, { props: { modelValue: 5 } })
    const input = wrapper.find('.ts-input-number__input').element as HTMLInputElement
    expect(input.value).toBe('5')
  })

  it('renders default controls (decrease and increase)', () => {
    const wrapper = mount(InputNumber)
    expect(wrapper.find('.ts-input-number__decrease').exists()).toBe(true)
    expect(wrapper.find('.ts-input-number__increase').exists()).toBe(true)
  })

  it('does not render controls when controls=false', () => {
    const wrapper = mount(InputNumber, { props: { controls: false } })
    expect(wrapper.find('.ts-input-number__decrease').exists()).toBe(false)
    expect(wrapper.find('.ts-input-number__increase').exists()).toBe(false)
  })

  it('renders btn-group when controlsPosition=right', () => {
    const wrapper = mount(InputNumber, { props: { controlsPosition: 'right' } })
    expect(wrapper.find('.ts-input-number__btn-group').exists()).toBe(true)
  })

  it('emits update:modelValue and change on increase', async () => {
    const wrapper = mount(InputNumber, { props: { modelValue: 5 } })
    await wrapper.find('.ts-input-number__increase').trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([6])
    expect(wrapper.emitted('change')![0]).toEqual([6])
  })

  it('emits update:modelValue and change on decrease', async () => {
    const wrapper = mount(InputNumber, { props: { modelValue: 5 } })
    await wrapper.find('.ts-input-number__decrease').trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([4])
  })

  it('clamps value to max on increase', async () => {
    const wrapper = mount(InputNumber, { props: { modelValue: 9, max: 10, step: 5 } })
    await wrapper.find('.ts-input-number__increase').trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([10])
  })

  it('clamps value to min on decrease', async () => {
    const wrapper = mount(InputNumber, { props: { modelValue: 1, min: 0, step: 5 } })
    await wrapper.find('.ts-input-number__decrease').trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([0])
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(InputNumber, { props: { modelValue: 5, disabled: true } })
    await wrapper.find('.ts-input-number__increase').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    expect(wrapper.classes()).toContain('is-disabled')
  })

  it('applies precision to result', async () => {
    const wrapper = mount(InputNumber, { props: { modelValue: 1.1, step: 0.1, precision: 2 } })
    await wrapper.find('.ts-input-number__increase').trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([1.2])
  })

  it('emits focus and adds focused class', async () => {
    const wrapper = mount(InputNumber)
    await wrapper.find('.ts-input-number__input').trigger('focus')
    expect(wrapper.emitted('focus')).toBeTruthy()
    expect(wrapper.classes()).toContain('is-focused')
  })

  it('emits change and blur on blur', async () => {
    const wrapper = mount(InputNumber, { props: { modelValue: 5 } })
    await wrapper.find('.ts-input-number__input').trigger('blur')
    expect(wrapper.emitted('blur')).toBeTruthy()
    expect(wrapper.emitted('change')![0]).toEqual([5])
  })

  it('emits input with parsed value when typing', async () => {
    const wrapper = mount(InputNumber)
    const input = wrapper.find('.ts-input-number__input')
    ;(input.element as HTMLInputElement).value = '12'
    await input.trigger('input')
    expect(wrapper.emitted('input')![0]).toEqual([12])
  })

  it('applies size class', () => {
    const wrapper = mount(InputNumber, { props: { size: 'large' } })
    expect(wrapper.classes()).toContain('ts-input-number--large')
  })

  it('applies readonly, placeholder and name attributes', () => {
    const wrapper = mount(InputNumber, {
      props: { readonly: true, placeholder: 'please input', name: 'qty' },
    })
    const input = wrapper.find('.ts-input-number__input').element as HTMLInputElement
    expect(input.readOnly).toBe(true)
    expect(input.placeholder).toBe('please input')
    expect(input.name).toBe('qty')
  })
})