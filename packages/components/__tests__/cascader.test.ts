import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { Cascader } from '../src/cascader/Cascader'

const sampleOptions = [
  {
    label: '中国', value: 'china',
    children: [
      { label: '北京', value: 'beijing' },
      { label: '上海', value: 'shanghai' },
    ],
  },
  { label: '美国', value: 'usa' },
]

describe('Cascader', () => {
  it('renders wrapper with placeholder', () => {
    const wrapper = mount(Cascader, { props: { options: sampleOptions } })
    expect(wrapper.find('.ts-cascader').exists()).toBe(true)
    expect(wrapper.find('.ts-cascader__selected').text()).toContain('请选择')
  })

  it('displays selected path when modelValue is provided', () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, modelValue: ['china', 'beijing'] },
    })
    expect(wrapper.find('.ts-cascader__selected').text()).toContain('中国')
    expect(wrapper.find('.ts-cascader__selected').text()).toContain('北京')
  })

  it('applies disabled class', () => {
    const wrapper = mount(Cascader, { props: { options: sampleOptions, disabled: true } })
    expect(wrapper.classes()).toContain('ts-cascader--disabled')
  })

  it('opens popper on click', async () => {
    const wrapper = mount(Cascader, { props: { options: sampleOptions } })
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(false)
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(true)
  })

  it('shows clear icon when clearable and has value', () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, modelValue: ['china', 'beijing'], clearable: true },
    })
    expect(wrapper.find('.ts-cascader__clear').exists()).toBe(true)
  })

  it('supports filterable prop', () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, filterable: true },
    })
    // filterable prop passes without error
    expect(wrapper.find('.ts-cascader').exists()).toBe(true)
  })

  it('expands to the next column on hover/click and selects a leaf', async () => {
    const wrapper = mount(Cascader, { props: { options: sampleOptions } })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    await nextTick()

    const firstLevel = wrapper.findAll('.ts-cascader__menu')[0].findAll('.ts-cascader__menu-item')
    await firstLevel[0].trigger('mouseenter')
    await firstLevel[0].trigger('click')
    await nextTick()

    const menus = wrapper.findAll('.ts-cascader__menu')
    expect(menus.length).toBe(2)
    const second = menus[1].findAll('.ts-cascader__menu-item')
    await second[0].trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['china', 'beijing']])
    expect(wrapper.emitted('change')?.[0]).toEqual([['china', 'beijing']])
    expect(wrapper.emitted('select')?.[0]).toEqual(['beijing'])
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(false)
  })

  it('emits scalar value when emitPath is false', async () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, emitPath: false },
    })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    const items = wrapper.findAll('.ts-cascader__menu-item')
    // 美国是叶子节点
    await items[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['usa'])
  })

  it('clears value via clear icon', async () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, modelValue: ['china', 'beijing'], clearable: true },
    })
    await wrapper.find('.ts-cascader__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[]])
    expect(wrapper.emitted('change')?.[0]).toEqual([[]])
  })

  it('resolves scalar modelValue to full path', () => {
    const wrapper = mount(Cascader, {
      props: { options: sampleOptions, modelValue: 'beijing' },
    })
    expect(wrapper.find('.ts-cascader__selected').text()).toContain('北京')
    expect(wrapper.find('.ts-cascader__selected').text()).toContain('中国')
  })

  it('closes popper when clicking outside', async () => {
    const wrapper = mount(Cascader, { props: { options: sampleOptions } })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(true)
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(false)
  })

  it('does not select disabled option', async () => {
    const options = [
      { label: 'A', value: 'a', disabled: true },
      { label: 'B', value: 'b' },
    ]
    const wrapper = mount(Cascader, { props: { options } })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    const items = wrapper.findAll('.ts-cascader__menu-item')
    await items[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })
})
