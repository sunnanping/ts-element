import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Empty } from '../src/empty/Empty'

describe('Empty', () => {
  it('renders with default description', () => {
    const wrapper = mount(Empty)
    expect(wrapper.text()).toContain('暂无数据')
    expect(wrapper.find('.ts-empty').exists()).toBe(true)
  })

  it('supports custom description prop', () => {
    const wrapper = mount(Empty, { props: { description: '这里啥都没有' } })
    expect(wrapper.text()).toContain('这里啥都没有')
  })

  it('supports description slot', () => {
    const wrapper = mount(Empty, { slots: { description: '<span>自定义描述</span>' } })
    expect(wrapper.text()).toContain('自定义描述')
  })

  it('supports default preset image', () => {
    const wrapper = mount(Empty, { props: { image: 'default' } })
    const img = wrapper.find('.ts-empty__image')
    expect(img.exists()).toBe(true)
    // default preset 用内置 SVG（通过 innerHTML 注入），没有单独的 img 标签
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('supports simple preset image', () => {
    const wrapper = mount(Empty, { props: { image: 'simple' } })
    const img = wrapper.find('.ts-empty__image')
    expect(img.exists()).toBe(true)
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('supports custom image url', () => {
    const wrapper = mount(Empty, { props: { image: 'https://example.com/empty.png' } })
    const img = wrapper.find('img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('https://example.com/empty.png')
  })

  it('supports imageSize as number', () => {
    const wrapper = mount(Empty, { props: { imageSize: 200 } })
    const img = wrapper.find('.ts-empty__image')
    expect(img.attributes('style')).toContain('200px')
  })

  it('supports default slot (footer)', () => {
    const wrapper = mount(Empty, { slots: { default: '<button>重试</button>' } })
    expect(wrapper.find('.ts-empty__footer').exists()).toBe(true)
    expect(wrapper.text()).toContain('重试')
  })
})
