import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Badge } from '../src/badge/Badge'

describe('Badge', () => {
  it('renders slot content', () => {
    const wrapper = mount(Badge, { slots: { default: '<button>点击</button>' } })
    expect(wrapper.find('.ts-badge__content').exists()).toBe(true)
  })

  it('shows value in badge', () => {
    const wrapper = mount(Badge, { props: { value: 5 } })
    expect(wrapper.text()).toContain('5')
  })

  it('shows max+ when value exceeds max', () => {
    const wrapper = mount(Badge, { props: { value: 150, max: 99 } })
    expect(wrapper.text()).toContain('99+')
  })

  it('renders as dot when isDot=true', () => {
    const wrapper = mount(Badge, { props: { isDot: true } })
    expect(wrapper.find('.ts-badge__badge--dot').exists()).toBe(true)
  })

  it('hides when hidden=true', () => {
    const wrapper = mount(Badge, { props: { value: 5, hidden: true } })
    expect(wrapper.find('.ts-badge__badge').exists()).toBe(false)
  })

  it('hides zero value by default', () => {
    const wrapper = mount(Badge, { props: { value: 0 } })
    expect(wrapper.find('.ts-badge__badge').exists()).toBe(false)
  })

  it('shows zero when showZero=true', () => {
    const wrapper = mount(Badge, { props: { value: 0, showZero: true } })
    expect(wrapper.find('.ts-badge__badge').exists()).toBe(true)
  })

  it('applies type class', () => {
    const wrapper = mount(Badge, { props: { value: 5, type: 'success' } })
    expect(wrapper.find('.ts-badge__badge--success').exists()).toBe(true)
  })
})
