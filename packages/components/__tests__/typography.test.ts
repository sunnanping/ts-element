import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Typography, Text, Title, Paragraph, TypographyLink } from '../src/typography/Typography'

describe('Typography', () => {
  it('renders container with direction and size classes', () => {
    const wrapper = mount(Typography, { props: { direction: 'horizontal', size: 'large' } })
    expect(wrapper.classes()).toContain('ts-typography')
    expect(wrapper.classes()).toContain('ts-typography--horizontal')
    expect(wrapper.classes()).toContain('ts-typography--large')
  })

  it('applies direction flex style', () => {
    const wrapper = mount(Typography, { props: { direction: 'horizontal' } })
    expect(wrapper.attributes('style')).toContain('flex-direction: row')
  })

  it('renders type class on container', () => {
    const wrapper = mount(Typography, { props: { type: 'primary' } })
    expect(wrapper.classes()).toContain('ts-typography--primary')
  })
})

describe('Text', () => {
  it('renders span by default', () => {
    const wrapper = mount(Text, { slots: { default: () => 'hello' } })
    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toContain('ts-typography-text')
  })

  it('renders custom tag', () => {
    const wrapper = mount(Text, { props: { tag: 'p' } })
    expect(wrapper.element.tagName).toBe('P')
  })

  it('applies modifier classes', () => {
    const wrapper = mount(Text, {
      props: { type: 'danger', size: 'small', disabled: true, delete: true, mark: true, strong: true, italic: true, underline: true, truncate: true },
    })
    const cls = wrapper.classes()
    expect(cls).toContain('ts-typography-text--danger')
    expect(cls).toContain('ts-typography-text--small')
    expect(cls).toContain('ts-typography-text--disabled')
    expect(cls).toContain('ts-typography-text--delete')
    expect(cls).toContain('ts-typography-text--mark')
    expect(cls).toContain('ts-typography-text--strong')
    expect(cls).toContain('ts-typography-text--italic')
    expect(cls).toContain('ts-typography-text--underline')
    expect(cls).toContain('ts-typography-text--truncate')
  })

  it('applies line clamp style', () => {
    const wrapper = mount(Text, { props: { lineClamp: 2 } })
    expect(wrapper.classes()).toContain('ts-typography-text--line-clamp')
    expect(wrapper.attributes('style')).toContain('line-clamp: 2')
  })
})

describe('Title', () => {
  it('renders correct heading tag for level', () => {
    const wrapper = mount(Title, { props: { level: 2 } })
    expect(wrapper.element.tagName).toBe('H2')
    expect(wrapper.classes()).toContain('ts-typography-title--level-2')
  })

  it('applies modifier classes', () => {
    const wrapper = mount(Title, {
      props: { level: 3, type: 'warning', italic: true, ellipsis: true, delete: true, mark: true, strong: true, underline: true },
    })
    const cls = wrapper.classes()
    expect(cls).toContain('ts-typography-title--warning')
    expect(cls).toContain('ts-typography-title--italic')
    expect(cls).toContain('ts-typography-title--ellipsis')
    expect(cls).toContain('ts-typography-title--delete')
    expect(cls).toContain('ts-typography-title--mark')
    expect(cls).toContain('ts-typography-title--strong')
    expect(cls).toContain('ts-typography-title--underline')
  })
})

describe('Paragraph', () => {
  it('renders p element with classes', () => {
    const wrapper = mount(Paragraph, { props: { size: 'small', ellipsis: true, truncated: true, expandable: true, disabled: true } })
    expect(wrapper.element.tagName).toBe('P')
    const cls = wrapper.classes()
    expect(cls).toContain('ts-typography-paragraph--small')
    expect(cls).toContain('ts-typography-paragraph--ellipsis')
    expect(cls).toContain('ts-typography-paragraph--truncated')
    expect(cls).toContain('ts-typography-paragraph--expandable')
    expect(cls).toContain('ts-typography-paragraph--disabled')
  })

  it('applies rows clamp style', () => {
    const wrapper = mount(Paragraph, { props: { rows: 3 } })
    expect(wrapper.classes()).toContain('ts-typography-paragraph--line-clamp')
    expect(wrapper.attributes('style')).toContain('line-clamp')
  })
})

describe('TypographyLink', () => {
  it('renders anchor when href provided', () => {
    const wrapper = mount(TypographyLink, { props: { href: '/docs', target: '_blank' } })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/docs')
    expect(wrapper.classes()).toContain('ts-typography-link--primary')
  })

  it('renders span when disabled', () => {
    const wrapper = mount(TypographyLink, { props: { href: '/docs', disabled: true } })
    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toContain('ts-typography-link--disabled')
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })
})