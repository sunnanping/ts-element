import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Divider } from '../src/divider/Divider'

describe('Divider', () => {
  it('renders horizontal by default', () => {
    const wrapper = mount(Divider)
    expect(wrapper.classes()).toContain('ts-divider--horizontal')
  })

  it('supports vertical direction', () => {
    const wrapper = mount(Divider, { props: { direction: 'vertical' } })
    expect(wrapper.classes()).toContain('ts-divider--vertical')
  })

  it('supports dashed prop', () => {
    const wrapper = mount(Divider, { props: { dashed: true } })
    expect(wrapper.classes()).toContain('ts-divider--dashed')
  })

  it('renders slot content with text class', () => {
    const wrapper = mount(Divider, { slots: { default: '分割线文本' } })
    expect(wrapper.classes()).toContain('ts-divider--with-text')
    expect(wrapper.text()).toContain('分割线文本')
  })

  it('supports contentPosition left', () => {
    const wrapper = mount(Divider, {
      props: { contentPosition: 'left' },
      slots: { default: 'Left Text' },
    })
    expect(wrapper.classes()).toContain('ts-divider--left')
  })

  it('supports contentPosition right', () => {
    const wrapper = mount(Divider, {
      props: { contentPosition: 'right' },
      slots: { default: 'Right Text' },
    })
    expect(wrapper.classes()).toContain('ts-divider--right')
  })

  it('has role separator', () => {
    const wrapper = mount(Divider)
    expect(wrapper.attributes('role')).toBe('separator')
  })

  it('does not render inner-text span without slot', () => {
    const wrapper = mount(Divider)
    expect(wrapper.find('.ts-divider__inner-text').exists()).toBe(false)
  })
})
