import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Space } from '../src/space/Space'

describe('Space', () => {
  it('renders horizontal by default', () => {
    const wrapper = mount(Space, { slots: { default: '<span>A</span><span>B</span>' } })
    expect(wrapper.classes()).toContain('ts-space--horizontal')
  })

  it('supports vertical direction', () => {
    const wrapper = mount(Space, {
      props: { direction: 'vertical' },
      slots: { default: '<span>A</span><span>B</span>' },
    })
    expect(wrapper.classes()).toContain('ts-space--vertical')
  })

  it('supports size prop as string', () => {
    const wrapper = mount(Space, {
      props: { size: 'large' },
      slots: { default: '<span>A</span><span>B</span>' },
    })
    const items = wrapper.findAll('.ts-space__item')
    expect(items.length).toBe(1) // 2 items → 1 wrapper (last one no margin)
    expect(items[0].attributes('style')).toContain('16px') // large=16
  })

  it('supports size prop as number', () => {
    const wrapper = mount(Space, {
      props: { size: 24 },
      slots: { default: '<span>A</span><span>B</span>' },
    })
    const items = wrapper.findAll('.ts-space__item')
    expect(items[0].attributes('style')).toContain('24px')
  })

  it('supports wrap prop', () => {
    const wrapper = mount(Space, {
      props: { wrap: true },
      slots: { default: '<span>A</span><span>B</span>' },
    })
    expect(wrapper.classes()).toContain('ts-space--wrap')
  })

  it('supports alignment prop', () => {
    const wrapper = mount(Space, {
      props: { alignment: 'end' },
      slots: { default: '<span>A</span><span>B</span>' },
    })
    expect(wrapper.attributes('style')).toContain('end')
  })

  it('renders children', () => {
    const wrapper = mount(Space, {
      slots: { default: '<span class="child-1">1</span><span class="child-2">2</span>' },
    })
    expect(wrapper.find('.child-1').exists()).toBe(true)
    expect(wrapper.find('.child-2').exists()).toBe(true)
  })

  it('single child has no wrapper item', () => {
    const wrapper = mount(Space, { slots: { default: '<span>Only</span>' } })
    expect(wrapper.findAll('.ts-space__item').length).toBe(0)
    expect(wrapper.text()).toContain('Only')
  })
})
