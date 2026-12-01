import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Avatar } from '../src/avatar/Avatar'

describe('Avatar', () => {
  it('renders slot content as text fallback', () => {
    const wrapper = mount(Avatar, { slots: { default: 'A' } })
    expect(wrapper.find('.ts-avatar__text').exists()).toBe(true)
    expect(wrapper.text()).toContain('A')
  })

  it('renders img when src provided', () => {
    const wrapper = mount(Avatar, { props: { src: 'https://example.com/a.png' } })
    const img = wrapper.find('img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('https://example.com/a.png')
  })

  it('renders icon when icon prop provided', () => {
    const wrapper = mount(Avatar, { props: { icon: 'ts-icon-User' } })
    expect(wrapper.find('.ts-avatar__icon').exists()).toBe(true)
  })

  it('applies shape class circle', () => {
    const wrapper = mount(Avatar, { props: { shape: 'circle' } })
    expect(wrapper.classes()).toContain('ts-avatar--circle')
  })

  it('applies shape class square', () => {
    const wrapper = mount(Avatar, { props: { shape: 'square' } })
    expect(wrapper.classes()).toContain('ts-avatar--square')
  })

  it('applies size class for string size', () => {
    const wrapper = mount(Avatar, { props: { size: 'large' } })
    expect(wrapper.classes()).toContain('ts-avatar--large')
  })

  it('applies numeric size as inline style', () => {
    const wrapper = mount(Avatar, { props: { size: 48 } })
    expect(wrapper.attributes('style')).toContain('width: 48px')
  })
})
