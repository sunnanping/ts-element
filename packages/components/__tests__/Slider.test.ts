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

  it('drags single handle and emits new value', async () => {
    const wrapper = mount(Slider, {
      props: { modelValue: 10, tooltipVisible: true },
      attachTo: document.body,
    })
    const slider = wrapper.find('.ts-slider').element as HTMLElement
    slider.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 10, right: 100, bottom: 10 }) as DOMRect

    const handle = wrapper.find('.ts-slider__handle')
    await handle.trigger('mousedown', { clientX: 10 })
    expect(wrapper.find('.ts-slider__tooltip').exists()).toBe(true)
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 50 }))
    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 50 }))

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([50])
    expect(wrapper.emitted('input')?.[0]).toEqual([50])
    expect(wrapper.emitted('change')).toBeTruthy()
    wrapper.unmount()
  })

  it('drags range handles and clamps crossing values', async () => {
    const wrapper = mount(Slider, {
      props: { range: true, modelValue: [20, 80] },
      attachTo: document.body,
    })
    const slider = wrapper.find('.ts-slider').element as HTMLElement
    slider.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 10, right: 100, bottom: 10 }) as DOMRect

    const handles = wrapper.findAll('.ts-slider__handle')
    await handles[0].trigger('mousedown', { clientX: 20 })
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 95 }))
    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 95 }))
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[80, 80]])

    await handles[1].trigger('mousedown', { clientX: 80 })
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 5 }))
    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 5 }))
    const last = wrapper.emitted('update:modelValue')!.at(-1)![0] as number[]
    expect(last[1]).toBe(last[0])
    wrapper.unmount()
  })

  it('does not drag when disabled', async () => {
    const wrapper = mount(Slider, { props: { disabled: true } })
    await wrapper.find('.ts-slider__handle').trigger('mousedown', { clientX: 10 })
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 50 }))
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('applies tooltip placement and custom class', () => {
    const wrapper = mount(Slider, {
      props: { tooltipVisible: true, placement: 'bottom', class: 'custom-slider' },
    })
    expect(wrapper.classes()).toContain('custom-slider')
    expect(wrapper.find('.ts-slider__tooltip').classes()).toContain('is-bottom')
  })

  it('applies is-vertical class in vertical mode', () => {
    const wrapper = mount(Slider, { props: { vertical: true } })
    expect(wrapper.classes()).toContain('is-vertical')
    expect(wrapper.find('.ts-slider__handle').attributes('aria-orientation')).toBe('vertical')
  })

  it('exposes slider role and aria attributes', () => {
    const wrapper = mount(Slider, { props: { modelValue: 30 } })
    const handle = wrapper.find('.ts-slider__handle')
    expect(handle.attributes('role')).toBe('slider')
    expect(handle.attributes('tabindex')).toBe('0')
    expect(handle.attributes('aria-valuemin')).toBe('0')
    expect(handle.attributes('aria-valuemax')).toBe('100')
    expect(handle.attributes('aria-valuenow')).toBe('30')
  })

  it('increases value by step on ArrowRight when focused', async () => {
    const wrapper = mount(Slider, { props: { modelValue: 10, step: 5 } })
    const handle = wrapper.find('.ts-slider__handle')
    await handle.trigger('focus')
    await handle.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([15])
  })

  it('supports Home and End keys', async () => {
    const wrapper = mount(Slider, { props: { modelValue: 50 } })
    const handle = wrapper.find('.ts-slider__handle')
    await handle.trigger('keydown', { key: 'Home' })
    await handle.trigger('keydown', { key: 'End' })
    const emitted = wrapper.emitted('update:modelValue')!
    expect(emitted[0]).toEqual([0])
    expect(emitted[1]).toEqual([100])
  })

  it('applies arrow keys to the focused handle in range mode', async () => {
    const wrapper = mount(Slider, { props: { range: true, modelValue: [20, 80], step: 1 } })
    const handles = wrapper.findAll('.ts-slider__handle')
    await handles[1].trigger('focus')
    await handles[1].trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[20, 81]])
  })
})
