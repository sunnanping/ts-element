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

  it('removes a tag via close icon', async () => {
    const wrapper = mount(InputTag, { props: { modelValue: ['a', 'b'] } })
    await wrapper.findAll('.ts-input-tag__close')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['b']])
    expect(wrapper.emitted('remove')?.[0]).toEqual(['a'])
  })

  it('does not remove a tag when disabled', async () => {
    const wrapper = mount(InputTag, { props: { modelValue: ['a'], disabled: true } })
    await wrapper.find('.ts-input-tag__close').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('clears all tags via clear icon', async () => {
    const wrapper = mount(InputTag, {
      props: { modelValue: ['a', 'b'], clearable: true },
    })
    await wrapper.find('.ts-input-tag__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[]])
    expect(wrapper.emitted('clear')).toBeTruthy()
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('')
  })

  it('removes last tag on Backspace when input empty', async () => {
    const wrapper = mount(InputTag, { props: { modelValue: ['a', 'b'] } })
    await wrapper.find('input').trigger('keydown', { key: 'Backspace' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['a']])
    expect(wrapper.emitted('remove')?.[0]).toEqual(['b'])
  })

  it('emits exceed when max reached on add', async () => {
    const wrapper = mount(InputTag, {
      props: { modelValue: ['a'], max: 1 },
    })
    const nativeInput = wrapper.find('input').element as HTMLInputElement
    nativeInput.value = 'b'
    nativeInput.dispatchEvent(new Event('input'))
    nativeInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('exceed')).toBeTruthy()
    expect(wrapper.emitted('add')).toBeFalsy()
  })

  it('tracks focus and blur and adds on blur when enabled', async () => {
    const wrapper = mount(InputTag, { props: { addOnBlur: true } })
    const input = wrapper.find('input')
    await input.trigger('focus')
    expect(wrapper.classes()).toContain('is-focus')
    expect(wrapper.emitted('focus')).toBeTruthy()

    await input.setValue('  tagged  ')
    await input.trigger('blur')
    expect(wrapper.emitted('blur')).toBeTruthy()
    expect(wrapper.emitted('add')?.[0]).toEqual(['tagged'])
  })

  it('ignores empty trimmed values and duplicates', async () => {
    const wrapper = mount(InputTag, { props: { modelValue: ['a'] } })
    const input = wrapper.find('input')
    await input.setValue('   ')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('add')).toBeFalsy()

    await input.setValue('a')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('add')).toBeFalsy()
  })

  it('allows duplicates when allowDuplicates is true', async () => {
    const wrapper = mount(InputTag, {
      props: { modelValue: ['a'], allowDuplicates: true },
    })
    const input = wrapper.find('input')
    await input.setValue('a')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('add')?.[0]).toEqual(['a'])
  })
})
