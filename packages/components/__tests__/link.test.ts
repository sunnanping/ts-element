import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Link } from '../src/link/Link'

describe('Link', () => {
  it('renders span when no href', () => {
    const wrapper = mount(Link, { slots: { default: () => 'text' } })
    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toContain('ts-link')
  })

  it('renders anchor when href provided', () => {
    const wrapper = mount(Link, { props: { href: '/home', target: '_blank' } })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/home')
    expect(wrapper.attributes('target')).toBe('_blank')
  })

  it('applies type class', () => {
    const wrapper = mount(Link, { props: { type: 'danger' } })
    expect(wrapper.classes()).toContain('ts-link--danger')
  })

  it('applies underline class', () => {
    const wrapper = mount(Link, { props: { underline: 'always' } })
    expect(wrapper.classes()).toContain('ts-link--underline-always')
  })

  it('emits click when not disabled', async () => {
    const wrapper = mount(Link)
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
  })

  it('does not emit click when disabled and adds disabled class', async () => {
    const wrapper = mount(Link, { props: { disabled: true } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeFalsy()
    expect(wrapper.classes()).toContain('ts-link--disabled')
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('renders icon when provided', () => {
    const wrapper = mount(Link, { props: { icon: 'ts-icon-edit' } })
    expect(wrapper.find('.ts-link__icon').exists()).toBe(true)
    expect(wrapper.find('.ts-link__content').exists()).toBe(true)
  })
})