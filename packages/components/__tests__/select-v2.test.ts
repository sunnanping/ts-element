import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { SelectV2 } from '../src/select-v2/SelectV2'

const options = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
]

describe('SelectV2', () => {
  it('renders placeholder when no value', () => {
    const wrapper = mount(SelectV2, { props: { options } })
    expect(wrapper.find('.ts-select__selected').text()).toContain('请选择')
  })

  it('displays selected label', () => {
    const wrapper = mount(SelectV2, { props: { options, modelValue: 'banana' } })
    expect(wrapper.find('.ts-select__selected').text()).toContain('Banana')
  })

  it('opens dropdown on click', async () => {
    const wrapper = mount(SelectV2, { props: { options } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-select-v2__popper').exists()).toBe(true)
    expect(wrapper.findAll('.ts-select__option').length).toBe(3)
  })

  it('does not open when disabled', async () => {
    const wrapper = mount(SelectV2, { props: { options, disabled: true } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-select-v2__popper').exists()).toBe(false)
    expect(wrapper.classes()).toContain('ts-select--disabled')
  })

  it('emits update:modelValue and change on select', async () => {
    const wrapper = mount(SelectV2, { props: { options } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    await wrapper.findAll('.ts-select__option')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['banana'])
    expect(wrapper.emitted('change')![0]).toEqual(['banana'])
  })

  it('renders multiple tags', () => {
    const wrapper = mount(SelectV2, {
      props: { options, multiple: true, modelValue: ['apple', 'cherry'] },
    })
    expect(wrapper.findAll('.ts-select__tag').length).toBe(2)
  })

  it('removes tag when tag close clicked', async () => {
    const wrapper = mount(SelectV2, {
      props: { options, multiple: true, modelValue: ['apple', 'cherry'] },
    })
    await wrapper.find('.ts-select__tag-close').trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([['cherry']])
    expect(wrapper.emitted('removeTag')![0]).toEqual(['apple'])
  })

  it('emits clear on clear icon click', async () => {
    const wrapper = mount(SelectV2, { props: { options, modelValue: 'apple', clearable: true } })
    await wrapper.find('.ts-select__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([undefined])
    expect(wrapper.emitted('clear')).toBeTruthy()
  })

  it('filters options when filterable and typing', async () => {
    const wrapper = mount(SelectV2, { props: { options, filterable: true } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    await wrapper.find('.ts-select__input').setValue('app')
    await nextTick()
    const items = wrapper.findAll('.ts-select__option')
    expect(items.length).toBe(1)
    expect(items[0].text()).toContain('Apple')
  })

  it('emits filter event on query input', async () => {
    const wrapper = mount(SelectV2, { props: { options, filterable: true } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    await wrapper.find('.ts-select__input').setValue('ba')
    expect(wrapper.emitted('filter')![0]).toEqual(['ba'])
  })

  it('marks active option and emits visibleChange', async () => {
    const wrapper = mount(SelectV2, { props: { options, modelValue: 'apple' } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    expect(wrapper.emitted('visibleChange')![0]).toEqual([true])
    const active = wrapper.findAll('.ts-select__option.is-active')
    expect(active.length).toBe(1)
    expect(active[0].text()).toContain('Apple')
  })

  it('shows empty text when no options', async () => {
    const wrapper = mount(SelectV2, { props: { options: [] } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-select__empty').exists()).toBe(true)
  })

  it('shows loading text when loading', async () => {
    const wrapper = mount(SelectV2, { props: { options, loading: true } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-select__loading').exists()).toBe(true)
  })
})