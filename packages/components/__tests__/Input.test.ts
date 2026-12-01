import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Input } from '../src/input/Input'

describe('Input', () => {
  it('renders input element', () => {
    const wrapper = mount(Input)
    expect(wrapper.find('input').exists()).toBe(true)
  })

  it('supports modelValue v-model', async () => {
    const wrapper = mount(Input, { props: { modelValue: 'hello' } })
    const input = wrapper.find('input')
    await input.setValue('world')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['world'])
  })

  it('shows placeholder', () => {
    const wrapper = mount(Input, { props: { placeholder: 'Enter...' } })
    expect(wrapper.find('input').attributes('placeholder')).toBe('Enter...')
  })

  it('renders with disabled prop', () => {
    const wrapper = mount(Input, { props: { disabled: true } })
    expect(wrapper.find('input').attributes('disabled')).toBeDefined()
    expect(wrapper.classes()).toContain('ts-input--disabled')
  })

  it('emits focus and blur', async () => {
    const wrapper = mount(Input)
    const input = wrapper.find('input')
    await input.trigger('focus')
    expect(wrapper.emitted('focus')).toBeTruthy()
    await input.trigger('blur')
    expect(wrapper.emitted('blur')).toBeTruthy()
  })
})
