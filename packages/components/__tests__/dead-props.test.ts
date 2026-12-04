import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { InputOTP } from '../src/input-otp/InputOTP'
import { Mention } from '../src/mention/Mention'

describe('InputOTP', () => {
  it('separated 为 true 时渲染分隔符', () => {
    const wrapper = mount(InputOTP, { props: { length: 4, separated: true } })
    expect(wrapper.find('.ts-input-otp--separated').exists()).toBe(true)
    expect(wrapper.findAll('.ts-input-otp__separator')).toHaveLength(3)
  })

  it('separated 默认不渲染分隔符', () => {
    const wrapper = mount(InputOTP, { props: { length: 4 } })
    expect(wrapper.findAll('.ts-input-otp__separator')).toHaveLength(0)
  })
})

describe('Mention', () => {
  it('clearable 且有值时显示清空按钮并清空', async () => {
    const wrapper = mount(Mention, { props: { modelValue: 'hello', clearable: true } })
    const clear = wrapper.find('.ts-mention__clear')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([''])
    expect(wrapper.emitted('change')![0]).toEqual([''])
  })

  it('无值或 clearable 为 false 时不显示清空按钮', () => {
    expect(mount(Mention, { props: { modelValue: '' } }).find('.ts-mention__clear').exists()).toBe(false)
    expect(mount(Mention, { props: { modelValue: 'x', clearable: false } }).find('.ts-mention__clear').exists()).toBe(false)
  })
})