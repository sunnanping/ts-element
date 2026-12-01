import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Border } from '../src/border/Border'

describe('Border', () => {
  it('renders root with direction and line style classes', () => {
    const wrapper = mount(Border, { props: { direction: 'top', lineStyle: 'dashed' } })
    expect(wrapper.classes()).toContain('ts-border')
    expect(wrapper.classes()).toContain('ts-border--top')
    expect(wrapper.classes()).toContain('ts-border--dashed')
  })

  it('applies border style for all direction', () => {
    const wrapper = mount(Border, { props: { direction: 'all', width: 2, color: '#000' } })
    expect(wrapper.attributes('style')).toContain('border: 2px solid rgb(0, 0, 0)')
  })

  it('applies border-top for top direction', () => {
    const wrapper = mount(Border, { props: { direction: 'top' } })
    expect(wrapper.attributes('style')).toContain('border-top')
  })

  it('applies both left and right for x direction', () => {
    const wrapper = mount(Border, { props: { direction: 'x' } })
    const style = wrapper.attributes('style')
    expect(style).toContain('border-left')
    expect(style).toContain('border-right')
  })

  it('applies both top and bottom for y direction', () => {
    const wrapper = mount(Border, { props: { direction: 'y' } })
    const style = wrapper.attributes('style')
    expect(style).toContain('border-top')
    expect(style).toContain('border-bottom')
  })

  it('hides border when show=false', () => {
    const wrapper = mount(Border, { props: { show: false } })
    expect(wrapper.classes()).toContain('ts-border--hidden')
    expect(wrapper.attributes('style')).toBeUndefined()
  })
})