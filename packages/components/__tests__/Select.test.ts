import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { Select } from '../src/select/Select'

const testOptions = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
]

describe('Select', () => {
  it('renders placeholder when no value', () => {
    const wrapper = mount(Select, { props: { options: testOptions } })
    expect(wrapper.find('.ts-select__selected').text()).toContain('请选择')
  })

  it('displays selected label', () => {
    const wrapper = mount(Select, {
      props: { options: testOptions, modelValue: 'apple' },
    })
    expect(wrapper.find('.ts-select__selected').text()).toContain('Apple')
  })

  it('opens dropdown on click', async () => {
    const wrapper = mount(Select, { props: { options: testOptions } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-select__popper').exists()).toBe(true)
    expect(wrapper.findAll('.ts-select__option').length).toBe(3)
  })

  it('emits update:modelValue when selecting', async () => {
    const wrapper = mount(Select, { props: { options: testOptions } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    const options = wrapper.findAll('.ts-select__option')
    await options[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['banana'])
  })

  it('renders multiple tags', () => {
    const wrapper = mount(Select, {
      props: {
        options: testOptions,
        multiple: true,
        modelValue: ['apple', 'banana'],
      },
    })
    expect(wrapper.findAll('.ts-select__tag').length).toBe(2)
  })

  it('does not open when disabled', async () => {
    const wrapper = mount(Select, {
      props: { options: testOptions, disabled: true },
    })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-select__popper').exists()).toBe(false)
  })
})
