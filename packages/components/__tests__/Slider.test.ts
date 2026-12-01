import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Slider } from '../src/slider/Slider'

describe('Slider', () => {
  it('renders correctly', () => {
    const wrapper = mount(Slider)
    expect(wrapper.find('.ts-slider').exists()).toBe(true)
    expect(wrapper.find('.ts-slider__bar').exists()).toBe(true)
  })

  it('renders range mode with two handles', () => {
    const wrapper = mount(Slider, {
      props: { range: true, modelValue: [20, 80] },
    })
    expect(wrapper.classes()).toContain('ts-slider--range')
    const handles = wrapper.findAll('.ts-slider__handle')
    expect(handles.length).toBe(2)
  })

  it('renders marks', () => {
    const marks = { 0: '0', 50: '50', 100: '100' }
    const wrapper = mount(Slider, { props: { marks } })
    expect(wrapper.find('.ts-slider__marks').exists()).toBe(true)
  })

  it('applies disabled class', () => {
    const wrapper = mount(Slider, { props: { disabled: true } })
    expect(wrapper.classes()).toContain('ts-slider--disabled')
  })

  it('renders showStops', () => {
    const wrapper = mount(Slider, { props: { showStops: true, step: 20 } })
    expect(wrapper.find('.ts-slider__stops').exists()).toBe(true)
  })
})
