import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Breadcrumb, BreadcrumbItem } from '../src/breadcrumb/Breadcrumb'

describe('Breadcrumb', () => {
  it('renders navigation root', () => {
    const wrapper = mount(Breadcrumb, {
      slots: { default: () => h(BreadcrumbItem, null, { default: () => 'Home' }) },
    })
    expect(wrapper.find('.ts-breadcrumb').exists()).toBe(true)
    expect(wrapper.find('.ts-breadcrumb').attributes('role')).toBe('navigation')
  })

  it('renders items', () => {
    const wrapper = mount(Breadcrumb, {
      slots: {
        default: () => [
          h(BreadcrumbItem, null, { default: () => 'Home' }),
          h(BreadcrumbItem, null, { default: () => 'List' }),
        ],
      },
    })
    expect(wrapper.findAll('.ts-breadcrumb__item').length).toBe(2)
  })

  it('renders default separator', () => {
    const wrapper = mount(Breadcrumb, {
      slots: { default: () => h(BreadcrumbItem, null, { default: () => 'Home' }) },
    })
    expect(wrapper.find('.ts-breadcrumb__separator').text()).toBe('/')
  })

  it('renders custom separator', () => {
    const wrapper = mount(Breadcrumb, {
      props: { separator: '>' },
      slots: { default: () => h(BreadcrumbItem, null, { default: () => 'Home' }) },
    })
    expect(wrapper.find('.ts-breadcrumb__separator').text()).toBe('>')
  })

  it('renders anchor when href provided', () => {
    const wrapper = mount(Breadcrumb, {
      slots: { default: () => h(BreadcrumbItem, { href: '/home' }, { default: () => 'Home' }) },
    })
    const anchor = wrapper.find('a.ts-breadcrumb__inner')
    expect(anchor.exists()).toBe(true)
    expect(anchor.attributes('href')).toBe('/home')
  })

  it('renders anchor when to is a string', () => {
    const wrapper = mount(Breadcrumb, {
      slots: { default: () => h(BreadcrumbItem, { to: '/list' }, { default: () => 'List' }) },
    })
    const anchor = wrapper.find('a.ts-breadcrumb__inner')
    expect(anchor.exists()).toBe(true)
    expect(anchor.attributes('href')).toBe('/list')
  })

  it('renders span inner when no href or to', () => {
    const wrapper = mount(Breadcrumb, {
      slots: { default: () => h(BreadcrumbItem, null, { default: () => 'Current' }) },
    })
    expect(wrapper.find('span.ts-breadcrumb__inner').text()).toBe('Current')
  })

  it('handles to object click without router gracefully', async () => {
    const wrapper = mount(Breadcrumb, {
      slots: { default: () => h(BreadcrumbItem, { to: { path: '/x' } }, { default: () => 'X' }) },
    })
    const anchor = wrapper.find('a.ts-breadcrumb__inner')
    await anchor.trigger('click')
    expect(wrapper.find('.ts-breadcrumb__item').exists()).toBe(true)
  })
})