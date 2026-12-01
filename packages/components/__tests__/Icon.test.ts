import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Icon, registerIcons, getIcon } from '../src/icon/Icon'

describe('Icon', () => {
  it('renders with builtin icon name', () => {
    const wrapper = mount(Icon, { props: { name: 'Close' } })
    expect(wrapper.classes()).toContain('ts-icon')
    expect(wrapper.classes()).toContain('ts-icon-Close')
  })

  it('renders SVG innerHTML', () => {
    const wrapper = mount(Icon, { props: { name: 'Close' } })
    const html = wrapper.html()
    expect(html).toContain('<svg')
  })

  it('supports size as number', () => {
    const wrapper = mount(Icon, { props: { name: 'Check', size: 24 } })
    expect(wrapper.attributes('style')).toContain('24px')
  })

  it('supports size as string', () => {
    const wrapper = mount(Icon, { props: { name: 'Check', size: '2rem' } })
    expect(wrapper.attributes('style')).toContain('2rem')
  })

  it('supports color prop', () => {
    const wrapper = mount(Icon, { props: { name: 'Warning', color: 'red' } })
    expect(wrapper.attributes('style')).toContain('red')
  })

  it('supports custom svg prop', () => {
    const wrapper = mount(Icon, { props: { name: 'Custom', svg: '<circle cx="12" cy="12" r="10"/>' } })
    const html = wrapper.html()
    expect(html).toContain('<circle')
  })

  it('supports custom class', () => {
    const wrapper = mount(Icon, { props: { name: 'Info', class: 'my-icon' } })
    expect(wrapper.classes()).toContain('my-icon')
  })

  it('registerIcons adds to builtin', () => {
    registerIcons({ MyCustom: '<path d="M0 0h24v24H0z"/>' })
    expect(getIcon('MyCustom')).toBe('<path d="M0 0h24v24H0z"/>')
  })

  it('getIcon returns undefined for unknown', () => {
    expect(getIcon('NonExistentIconXYZ')).toBeUndefined()
  })

  it('aria-hidden is true', () => {
    const wrapper = mount(Icon, { props: { name: 'ArrowDown' } })
    expect(wrapper.attributes('aria-hidden')).toBe('true')
  })
})
