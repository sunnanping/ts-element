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
    expect(wrapper.emitted('change')?.[0]).toEqual([''])
  })

  it('clears value via clear icon', async () => {
    const wrapper = mount(Input, { props: { modelValue: 'abc', clearable: true } })
    const clear = wrapper.find('.ts-input__clear')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
    expect(wrapper.emitted('clear')).toBeTruthy()
  })

  it('does not show clear icon when disabled', () => {
    const wrapper = mount(Input, {
      props: { modelValue: 'abc', clearable: true, disabled: true },
    })
    expect(wrapper.find('.ts-input__clear').exists()).toBe(false)
  })

  it('emits keydown event', async () => {
    const wrapper = mount(Input)
    await wrapper.find('input').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('keydown')).toBeTruthy()
  })

  it('toggles password visibility', async () => {
    const wrapper = mount(Input, {
      props: { type: 'password', showPassword: true, modelValue: 'secret' },
    })
    const input = () => wrapper.find('input')
    expect(input().attributes('type')).toBe('password')
    await wrapper.find('.ts-input__password').trigger('click')
    expect(input().attributes('type')).toBe('text')
    await wrapper.find('.ts-input__password').trigger('click')
    expect(input().attributes('type')).toBe('password')
  })

  it('renders prefix/suffix slots and prepend', () => {
    const wrapper = mount(Input, {
      props: { prepend: 'http://', suffix: 'kg', append: 'cm' },
      slots: { prefix: () => 'P', prefixInner: () => '>>' },
    })
    expect(wrapper.find('.ts-input__prepend').text()).toContain('http://')
    expect(wrapper.find('.ts-input__prefix').text()).toContain('P')
    expect(wrapper.find('.ts-input__prefix-inner').text()).toContain('>>')
    expect(wrapper.find('.ts-input__suffix').text()).toContain('kg')
    expect(wrapper.find('.ts-input__append').text()).toContain('cm')
  })

  it('renders textarea with maxlength counter', async () => {
    const wrapper = mount(Input, {
      props: { type: 'textarea', modelValue: 'abc', maxlength: 10 },
    })
    expect(wrapper.find('textarea').exists()).toBe(true)
    expect(wrapper.find('.ts-input__count').text()).toBe('3/10')
    await wrapper.find('textarea').trigger('focus')
    await wrapper.find('textarea').trigger('keydown', { key: 'a' })
    await wrapper.find('textarea').trigger('blur')
    expect(wrapper.emitted('focus')).toBeTruthy()
    expect(wrapper.emitted('keydown')).toBeTruthy()
    expect(wrapper.emitted('blur')).toBeTruthy()
  })

  it('applies size/readonly classes', () => {
    const wrapper = mount(Input, { props: { size: 'small', readonly: true } })
    expect(wrapper.classes()).toContain('ts-input--small')
    expect(wrapper.classes()).toContain('ts-input--readonly')
  })

  it('autosize 为 textarea 设置自适应高度', async () => {
    const wrapper = mount(Input, {
      props: { type: 'textarea', autosize: { minRows: 2, maxRows: 4 }, modelValue: 'a' },
    })
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    const textarea = wrapper.find('textarea').element as HTMLTextAreaElement
    expect(textarea.style.height).toMatch(/px$/)
  })

  it('非 textarea 忽略 autosize', () => {
    const wrapper = mount(Input, { props: { autosize: true } })
    expect(wrapper.find('input').exists()).toBe(true)
    expect((wrapper.find('input').element as HTMLInputElement).style.height).toBe('')
  })
})
