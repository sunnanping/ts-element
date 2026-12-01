import { describe, it, expect, vi } from 'vitest'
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

  it('removes a tag in multiple mode', async () => {
    const wrapper = mount(Select, {
      props: { options: testOptions, multiple: true, modelValue: ['apple', 'banana'] },
    })
    await wrapper.find('.ts-select__tag-close').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['banana']])
    expect(wrapper.emitted('removeTag')?.[0]).toEqual(['apple'])
  })

  it('clears a single value via clear icon', async () => {
    const wrapper = mount(Select, {
      props: { options: testOptions, modelValue: 'apple', clearable: true },
    })
    await wrapper.find('.ts-select__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([undefined])
    expect(wrapper.emitted('clear')).toBeTruthy()
  })

  it('filters options and emits filter when filterable', async () => {
    const wrapper = mount(Select, {
      props: { options: testOptions, filterable: true },
    })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    await wrapper.find('.ts-select__input').setValue('ban')
    await nextTick()
    expect(wrapper.emitted('filter')?.[0]).toEqual(['ban'])
    const opts = wrapper.findAll('.ts-select__option')
    expect(opts.length).toBe(1)
    expect(opts[0].text()).toContain('Banana')
  })

  it('calls remoteMethod when remote filtering', async () => {
    const remoteMethod = vi.fn()
    const wrapper = mount(Select, {
      props: { options: testOptions, filterable: true, remote: true, remoteMethod },
    })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    await wrapper.find('.ts-select__input').setValue('a')
    expect(remoteMethod).toHaveBeenCalledWith('a')
  })

  it('emits focus/blur and closes on blur', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Select, {
      props: { options: testOptions, filterable: true },
    })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    await wrapper.find('.ts-select__input').trigger('focus')
    expect(wrapper.emitted('focus')).toBeTruthy()
    expect(wrapper.classes()).toContain('ts-select--focus')

    await wrapper.find('.ts-select__input').trigger('blur')
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(wrapper.emitted('blur')).toBeTruthy()
    vi.useRealTimers()
  })

  it('supports keyboard navigation and selection', async () => {
    const wrapper = mount(Select, { props: { options: testOptions } })
    const trigger = wrapper.find('.ts-select__wrapper')
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(wrapper.find('.ts-select__popper').exists()).toBe(true)
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await trigger.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['banana'])
  })

  it('closes on Escape key', async () => {
    const wrapper = mount(Select, { props: { options: testOptions } })
    const trigger = wrapper.find('.ts-select__wrapper')
    await trigger.trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-select__popper').exists()).toBe(true)
    await trigger.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(wrapper.find('.ts-select__popper').exists()).toBe(false)
  })

  it('cycles keyboard navigation with ArrowUp', async () => {
    const wrapper = mount(Select, { props: { options: testOptions } })
    const trigger = wrapper.find('.ts-select__wrapper')
    // 先打开并选中第一项
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await trigger.trigger('keydown', { key: 'ArrowUp' })
    await trigger.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['apple'])
  })

  it('closes when clicking outside', async () => {
    const wrapper = mount(Select, { props: { options: testOptions } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-select__popper').exists()).toBe(true)
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-select__popper').exists()).toBe(false)
  })

  it('renders loading and empty states', async () => {
    const loadingWrapper = mount(Select, {
      props: { options: [], loading: true, loadingText: '加载中' },
    })
    await loadingWrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    expect(loadingWrapper.find('.ts-select__loading').text()).toContain('加载中')

    const emptyWrapper = mount(Select, { props: { options: [], noDataText: '没有数据' } })
    await emptyWrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    expect(emptyWrapper.find('.ts-select__empty').text()).toContain('没有数据')
  })

  it('toggles options in multiple mode and respects multipleLimit', async () => {
    const wrapper = mount(Select, {
      props: { options: testOptions, multiple: true, modelValue: ['apple'], multipleLimit: 1 },
    })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    await wrapper.findAll('.ts-select__option')[1].trigger('click')
    // 已达到上限不会新增
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('collapses extra tags when collapseTags is set', () => {
    const wrapper = mount(Select, {
      props: {
        options: testOptions,
        multiple: true,
        modelValue: ['apple', 'banana', 'cherry'],
        collapseTags: true,
        maxCollapseTags: 1,
      },
    })
    expect(wrapper.findAll('.ts-select__tag').length).toBe(1)
    expect(wrapper.find('.ts-select__collapse-tag').text()).toContain('+2')
  })
})
