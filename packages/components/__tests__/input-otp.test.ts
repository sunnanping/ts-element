import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { InputOTP } from '../src/input-otp/InputOTP'

describe('InputOTP', () => {
  it('renders correct number of input boxes', () => {
    const wrapper = mount(InputOTP, { props: { length: 4 } })
    expect(wrapper.findAll('input').length).toBe(4)
  })

  it('renders default length of 4', () => {
    const wrapper = mount(InputOTP)
    expect(wrapper.findAll('input').length).toBe(4)
  })

  it('supports custom length', () => {
    const wrapper = mount(InputOTP, { props: { length: 6 } })
    expect(wrapper.findAll('input').length).toBe(6)
  })

  it('applies disabled to all inputs when disabled', () => {
    const wrapper = mount(InputOTP, { props: { disabled: true } })
    const inputs = wrapper.findAll('input')
    inputs.forEach((inp) => {
      expect(inp.attributes('disabled')).toBeDefined()
    })
  })

  it('emits update:modelValue as user types', async () => {
    const wrapper = mount(InputOTP, { props: { length: 4 } })
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('1')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['1'])
    await inputs[1].setValue('2')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual(['12'])
  })

  it('emits finish when all digits filled', async () => {
    const wrapper = mount(InputOTP, { props: { length: 4 } })
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('a')
    await inputs[1].setValue('b')
    await inputs[2].setValue('c')
    await inputs[3].setValue('d')
    expect(wrapper.emitted('finish')).toBeTruthy()
  })
})
