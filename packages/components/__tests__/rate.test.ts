import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Rate } from '../src/rate/Rate'

describe('Rate', () => {
  it('renders five stars by default', () => {
    const wrapper = mount(Rate)
    expect(wrapper.findAll('.ts-rate__star').length).toBe(5)
  })

  it('renders stars matching modelValue filled', () => {
    const wrapper = mount(Rate, { props: { modelValue: 3 } })
    const full = wrapper.findAll('.ts-rate__star--full')
    expect(full.length).toBe(3)
  })

  it('supports allowHalf with half star', () => {
    const wrapper = mount(Rate, { props: { modelValue: 2.5, allowHalf: true } })
    expect(wrapper.find('.ts-rate__star--half').exists()).toBe(true)
  })

  it('applies disabled class when disabled', () => {
    const wrapper = mount(Rate, { props: { disabled: true } })
    expect(wrapper.classes()).toContain('ts-rate--disabled')
  })

  it('emits change on star click', async () => {
    const wrapper = mount(Rate)
    const stars = wrapper.findAll('.ts-rate__star')
    await stars[2].trigger('click')
    expect(wrapper.emitted('change')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
  })

  it('applies custom color prop', () => {
    const wrapper = mount(Rate, { props: { modelValue: 2, color: '#ff0000' } })
    const filledSvgs = wrapper.findAll('.ts-rate__star--full svg')
    expect(filledSvgs[0].attributes('fill')).toBe('#ff0000')
  })

  it('applies size class', () => {
    const wrapper = mount(Rate, { props: { size: 'large' } })
    expect(wrapper.classes()).toContain('ts-rate--large')
  })

  it('renders text when showText and texts are provided', () => {
    const wrapper = mount(Rate, {
      props: { modelValue: 3, showText: true, texts: ['差', '中', '好', '优', '极佳'] },
    })
    expect(wrapper.find('.ts-rate__text').exists()).toBe(true)
  })
})
