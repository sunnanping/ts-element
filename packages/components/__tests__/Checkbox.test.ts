import { describe, it, expect } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import { Checkbox, CheckboxGroup } from '../src/checkbox/Checkbox'

describe('Checkbox', () => {
  it('renders correctly', () => {
    const wrapper = mount(Checkbox, { props: { label: 'apple' }, slots: { default: 'Apple' } })
    expect(wrapper.find('.ts-checkbox').exists()).toBe(true)
    expect(wrapper.find('.ts-checkbox__label').text()).toBe('Apple')
  })

  it('shows indeterminate class', () => {
    const wrapper = mount(Checkbox, { props: { indeterminate: true } })
    expect(wrapper.classes()).toContain('ts-checkbox--indeterminate')
  })

  it('toggle boolean value on change', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: false, label: 'a' } })
    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([true])
  })

  it('supports array model (group mode)', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: ['a'], label: 'b' } })
    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([['a', 'b']])
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: false, disabled: true } })
    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('CheckboxGroup renders wrapper', () => {
    const wrapper = mount(CheckboxGroup, { slots: { default: 'hello' } })
    expect(wrapper.find('.ts-checkbox-group').exists()).toBe(true)
  })

  it('CheckboxGroup 继承 disabled 并应用 fill/textColor', () => {
    const wrapper = mount(CheckboxGroup, {
      props: { modelValue: ['a'], disabled: true, fill: 'rgb(1, 2, 3)', textColor: 'rgb(4, 5, 6)' },
      slots: {
        default: () => [h(Checkbox, { modelValue: ['a'], label: 'a' }, () => 'A')],
      },
    })
    const box = wrapper.findComponent(Checkbox)
    expect(box.find('input').attributes('disabled')).toBeDefined()
    const inner = box.find('.ts-checkbox__inner').element as HTMLElement
    expect(inner.style.backgroundColor).toBe('rgb(1, 2, 3)')
    const label = box.find('.ts-checkbox__label').element as HTMLElement
    expect(label.style.color).toBe('rgb(4, 5, 6)')
  })

  it('CheckboxGroup 的 min 阻止取消唯一选中项', async () => {
    const wrapper = mount(CheckboxGroup, {
      props: { modelValue: ['a'], min: 1 },
      slots: {
        default: () => [h(Checkbox, { modelValue: ['a'], label: 'a' }, () => 'A')],
      },
    })
    const box = wrapper.findComponent(Checkbox)
    await box.find('input').trigger('change')
    expect(box.emitted('update:modelValue')).toBeFalsy()
  })

  it('CheckboxGroup 的 max 阻止超出上限继续勾选', async () => {
    const wrapper = mount(CheckboxGroup, {
      props: { modelValue: ['a'], max: 1 },
      slots: {
        default: () => [h(Checkbox, { modelValue: ['a'], label: 'b' }, () => 'B')],
      },
    })
    const box = wrapper.findComponent(Checkbox)
    await box.find('input').trigger('change')
    expect(box.emitted('update:modelValue')).toBeFalsy()
  })

  it('CheckboxGroup 在未达上限时允许勾选', async () => {
    const wrapper = mount(CheckboxGroup, {
      props: { modelValue: ['a'], max: 2 },
      slots: {
        default: () => [h(Checkbox, { modelValue: ['a'], label: 'b' }, () => 'B')],
      },
    })
    const box = wrapper.findComponent(Checkbox)
    await box.find('input').trigger('change')
    expect(box.emitted('update:modelValue')![0]).toEqual([['a', 'b']])
  })
})
