import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Mention } from '../src/mention/Mention'

describe('Mention', () => {
  it('renders textarea', () => {
    const wrapper = mount(Mention)
    expect(wrapper.find('textarea').exists()).toBe(true)
  })

  it('shows modelValue content', () => {
    const wrapper = mount(Mention, { props: { modelValue: 'hello @world' } })
    expect(wrapper.find('textarea').element.value).toBe('hello @world')
  })

  it('applies placeholder', () => {
    const wrapper = mount(Mention, { props: { placeholder: 'type here...' } })
    expect(wrapper.find('textarea').attributes('placeholder')).toBe('type here...')
  })

  it('supports disabled prop', () => {
    const wrapper = mount(Mention, { props: { disabled: true } })
    expect(wrapper.find('textarea').attributes('disabled')).toBeDefined()
  })

  it('emits update:modelValue on input', async () => {
    const wrapper = mount(Mention)
    const ta = wrapper.find('textarea')
    await ta.setValue('new value')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('change')).toBeTruthy()
  })
})
