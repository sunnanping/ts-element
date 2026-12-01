import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Radio, RadioGroup } from '../src/radio/Radio'

describe('RadioGroup', () => {
  it('renders wrapper class', () => {
    const wrapper = mount(RadioGroup)
    expect(wrapper.find('.ts-radio-group').exists()).toBe(true)
  })

  it('applies size class', () => {
    const wrapper = mount(RadioGroup, { props: { size: 'large' } })
    expect(wrapper.classes()).toContain('ts-radio-group--large')
  })

  it('v-model single select: clicking child emits update', async () => {
    const Wrapper = {
      components: { RadioGroup, Radio },
      template: `
        <RadioGroup v-model="val">
          <Radio label="a" />
          <Radio label="b" />
        </RadioGroup>
      `,
      data() {
        return { val: '' }
      },
    }
    const wrapper = mount(Wrapper)
    await wrapper.findAll('input')[0].trigger('change')
    const radioA = wrapper.findAllComponents(Radio)[0]
    expect(radioA.emitted('update:modelValue')?.[0]?.[0]).toBe('a')
  })

  it('disabled group prop present', () => {
    const wrapper = mount(RadioGroup, { props: { disabled: true } })
    expect(wrapper.props('disabled')).toBe(true)
  })

  it('fill and textColor props', () => {
    const wrapper = mount(RadioGroup, { props: { fill: '#f00', textColor: '#fff' } })
    expect(wrapper.props('fill')).toBe('#f00')
    expect(wrapper.props('textColor')).toBe('#fff')
  })

  it('renders multiple Radio children', () => {
    const Wrapper = {
      components: { RadioGroup, Radio },
      template: `
        <RadioGroup>
          <Radio label="a" />
          <Radio label="b" />
          <Radio label="c" />
        </RadioGroup>
      `,
    }
    const wrapper = mount(Wrapper)
    expect(wrapper.findAll('.ts-radio').length).toBe(3)
  })
})
