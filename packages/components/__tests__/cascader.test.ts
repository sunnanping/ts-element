import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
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
})
