import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Color } from '../src/color/Color'

describe('Color', () => {
  it('renders root and color block', () => {
    const wrapper = mount(Color, { props: { color: '#ff0000' } })
    expect(wrapper.classes()).toContain('ts-color')
    expect(wrapper.find('div').exists()).toBe(true)
  })

  it('applies size to block style', () => {
    const wrapper = mount(Color, { props: { size: 32 } })
    const style = wrapper.find('.ts-color > div').attributes('style')
    expect(style).toContain('width: 32px')
    expect(style).toContain('height: 32px')
  })

  it('applies rounded class and border radius', () => {
    const wrapper = mount(Color, { props: { rounded: true } })
    expect(wrapper.classes()).toContain('ts-color--rounded')
    expect(wrapper.find('.ts-color > div').attributes('style')).toContain('border-radius: 50%')
  })

  it('emits click on block click', async () => {
    const wrapper = mount(Color)
    await wrapper.find('.ts-color > div').trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
  })

  it('renders label in hex format', () => {
    const wrapper = mount(Color, { props: { color: '#ff0000', showLabel: true } })
    expect(wrapper.find('.ts-color__label').text()).toBe('#ff0000')
  })

  it('renders label in rgb format', () => {
    const wrapper = mount(Color, { props: { color: '#ff0000', showLabel: true, colorFormat: 'rgb' } })
    expect(wrapper.find('.ts-color__label').text()).toBe('rgb(255, 0, 0)')
  })
})