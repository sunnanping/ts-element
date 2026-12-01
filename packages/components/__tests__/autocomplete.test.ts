import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { Autocomplete } from '../src/autocomplete/Autocomplete'

const suggestions = ['apple', 'banana', 'cherry']

describe('Autocomplete', () => {
  it('renders input with placeholder', () => {
    const wrapper = mount(Autocomplete, { props: { placeholder: 'search' } })
    const input = wrapper.find('.ts-autocomplete__input').element as HTMLInputElement
    expect(input.placeholder).toBe('search')
  })

  it('adds disabled class when disabled', () => {
    const wrapper = mount(Autocomplete, { props: { disabled: true } })
    expect(wrapper.classes()).toContain('ts-autocomplete--disabled')
    expect((wrapper.find('.ts-autocomplete__input').element as HTMLInputElement).disabled).toBe(true)
  })

  it('emits update:modelValue and input when typing', async () => {
    const wrapper = mount(Autocomplete, { props: { suggestions } })
    await wrapper.find('.ts-autocomplete__input').setValue('app')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['app'])
    expect(wrapper.emitted('input')![0]).toEqual(['app'])
  })

  it('filters local suggestions and shows popper', async () => {
    const wrapper = mount(Autocomplete, { props: { suggestions } })
    await wrapper.find('.ts-autocomplete__input').setValue('app')
    await nextTick()
    expect(wrapper.find('.ts-autocomplete__popper').exists()).toBe(true)
    const items = wrapper.findAll('.ts-autocomplete__item')
    expect(items.length).toBe(1)
    expect(items[0].text()).toContain('apple')
  })

  it('highlights first item by default', async () => {
    const wrapper = mount(Autocomplete, { props: { suggestions } })
    await wrapper.find('.ts-autocomplete__input').setValue('')
    await nextTick()
    const items = wrapper.findAll('.ts-autocomplete__item')
    expect(items[0].classes()).toContain('is-active')
  })

  it('does not highlight first item when highlightFirstItem=false', async () => {
    const wrapper = mount(Autocomplete, { props: { suggestions, highlightFirstItem: false } })
    await wrapper.find('.ts-autocomplete__input').setValue('')
    await nextTick()
    const active = wrapper.findAll('.ts-autocomplete__item.is-active')
    expect(active.length).toBe(0)
  })

  it('selects item on mousedown and emits events', async () => {
    const wrapper = mount(Autocomplete, { props: { suggestions } })
    await wrapper.find('.ts-autocomplete__input').setValue('ban')
    await nextTick()
    await wrapper.find('.ts-autocomplete__item').trigger('mousedown')
    expect(wrapper.emitted('select')).toBeTruthy()
    const updates = wrapper.emitted('update:modelValue')!
    expect(updates[updates.length - 1]).toEqual(['banana'])
    expect(wrapper.emitted('change')![0]).toEqual(['banana'])
  })

  it('moves highlight with ArrowDown and selects with Enter', async () => {
    const wrapper = mount(Autocomplete, { props: { suggestions } })
    const input = wrapper.find('.ts-autocomplete__input')
    await input.setValue('')
    await nextTick()
    await input.trigger('keydown', { key: 'ArrowDown' })
    const items = wrapper.findAll('.ts-autocomplete__item')
    expect(items[1].classes()).toContain('is-active')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('select')).toBeTruthy()
  })

  it('closes popper on Escape', async () => {
    const wrapper = mount(Autocomplete, { props: { suggestions } })
    const input = wrapper.find('.ts-autocomplete__input')
    await input.setValue('a')
    await nextTick()
    expect(wrapper.find('.ts-autocomplete__popper').exists()).toBe(true)
    await input.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(wrapper.find('.ts-autocomplete__popper').exists()).toBe(false)
  })

  it('emits clear events when clear button clicked', async () => {
    const wrapper = mount(Autocomplete, {
      props: { suggestions, clearable: true, modelValue: 'apple' },
    })
    const clear = wrapper.find('.ts-autocomplete__clear')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([''])
    expect(wrapper.emitted('change')![0]).toEqual([''])
  })

  it('uses fetchSuggestions callback', async () => {
    const fetchSuggestions = (_q: string, cb: (arg: any[]) => void) => {
      cb([{ value: 'remote', desc: 'from server' }])
    }
    const wrapper = mount(Autocomplete, { props: { fetchSuggestions } })
    await wrapper.find('.ts-autocomplete__input').setValue('re')
    await nextTick()
    expect(wrapper.text()).toContain('remote')
    expect(wrapper.text()).toContain('from server')
  })

  it('uses async fetchSuggestions returning promise', async () => {
    const fetchSuggestions = async () => [{ value: 'async-item' }]
    const wrapper = mount(Autocomplete, { props: { fetchSuggestions } })
    await wrapper.find('.ts-autocomplete__input').setValue('a')
    await flushPromises()
    await nextTick()
    expect(wrapper.text()).toContain('async-item')
  })

  it('triggers suggestions on focus when triggerOnFocus=true', async () => {
    const wrapper = mount(Autocomplete, { props: { suggestions } })
    await wrapper.find('.ts-autocomplete__input').trigger('focus')
    await nextTick()
    expect(wrapper.emitted('focus')).toBeTruthy()
    expect(wrapper.find('.ts-autocomplete__popper').exists()).toBe(true)
  })

  it('shows loading indicator', async () => {
    const wrapper = mount(Autocomplete, { props: { suggestions, loading: true } })
    await wrapper.find('.ts-autocomplete__input').setValue('a')
    await nextTick()
    expect(wrapper.find('.ts-autocomplete__loading').exists()).toBe(true)
  })
})