import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { InputTag } from '../src/input-tag/InputTag'

describe('InputTag', () => {
  it('renders tags from modelValue', () => {
    const wrapper = mount(InputTag, { props: { modelValue: ['a', 'b'] } })
    expect(wrapper.findAll('.ts-input-tag__item').length).toBe(2)
    expect(wrapper.text()).toContain('a')
    expect(wrapper.text()).toContain('b')
  })

  it('renders placeholder when no tags', () => {
    const wrapper = mount(InputTag, { props: { placeholder: 'Enter tags' } })
    expect(wrapper.find('input').attributes('placeholder')).toBe('Enter tags')
  })

  it('adds tag on Enter key', async () => {
    const wrapper = mount(InputTag, { props: { triggerKeys: ['Enter'] } })
    const input = wrapper.find('input')
    await input.setValue('hello')
    const nativeInput = input.element as HTMLInputElement
    const enterEvent = new KeyboardEvent('keydown', {
      key: 'Enter', code: 'Enter', bubbles: true, cancelable: true,
    })
    nativeInput.dispatchEvent(enterEvent)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    const emitted = wrapper.emitted('update:modelValue')![0][0] as string[]
    expect(emitted).toContain('hello')
  })

  it('does not add duplicate tag when allowDuplicates is false', async () => {
    const wrapper = mount(InputTag, {
      props: { modelValue: ['a'], allowDuplicates: false },
    })
    const input = wrapper.find('input')
    await input.setValue('a')
    const nativeInput = input.element as HTMLInputElement
    const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    nativeInput.dispatchEvent(enterEvent)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('disables input when max is reached', () => {
    const wrapper = mount(InputTag, {
      props: { modelValue: ['a', 'b'], max: 2 },
    })
    const input = wrapper.find('input')
    expect(input.attributes('disabled')).toBeDefined()
  })
})
