import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Segmented } from '../src/segmented/Segmented'

const options = ['Daily', 'Weekly', 'Monthly']

describe('Segmented', () => {
  it('renders root and items from string options', () => {
    const wrapper = mount(Segmented, { props: { options } })
    expect(wrapper.classes()).toContain('ts-segmented')
    expect(wrapper.findAll('.ts-segmented__item').length).toBe(3)
  })

  it('marks active item based on modelValue', () => {
    const wrapper = mount(Segmented, { props: { options, modelValue: 'Weekly' } })
    const items = wrapper.findAll('.ts-segmented__item')
    expect(items[1].classes()).toContain('ts-segmented__item--active')
  })

  it('emits update:modelValue and change on select', async () => {
    const wrapper = mount(Segmented, { props: { options, modelValue: 'Daily' } })
    await wrapper.findAll('.ts-segmented__item')[2].trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['Monthly'])
    expect(wrapper.emitted('change')![0][0]).toBe('Monthly')
  })

  it('does not emit when selecting active item', async () => {
    const wrapper = mount(Segmented, { props: { options, modelValue: 'Daily' } })
    await wrapper.findAll('.ts-segmented__item')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('applies size and block classes', () => {
    const wrapper = mount(Segmented, { props: { options, size: 'large', block: true } })
    expect(wrapper.classes()).toContain('ts-segmented--large')
    expect(wrapper.classes()).toContain('ts-segmented--block')
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(Segmented, { props: { options, disabled: true } })
    await wrapper.findAll('.ts-segmented__item')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    expect(wrapper.findAll('.ts-segmented__item')[0].classes()).toContain('ts-segmented__item--disabled')
  })

  it('renders icon for object options', () => {
    const wrapper = mount(Segmented, {
      props: { options: [{ label: 'A', value: 'a', icon: 'ts-icon-star' }], modelValue: 'a' },
    })
    expect(wrapper.find('.ts-segmented__icon').exists()).toBe(true)
  })

  it('adds justify class to items container', () => {
    const wrapper = mount(Segmented, { props: { options, justify: true } })
    expect(wrapper.find('.ts-segmented__items').classes()).toContain('ts-segmented__items--justify')
  })
})