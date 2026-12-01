import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Container, Header, Aside, Main, Footer, Row, Col } from '../src/grid/Grid'

describe('Grid layout', () => {
  it('renders Container with direction class', () => {
    const wrapper = mount(Container, { props: { direction: 'vertical' } })
    expect(wrapper.element.tagName).toBe('SECTION')
    expect(wrapper.classes()).toContain('ts-container--vertical')
  })

  it('Container defaults to horizontal direction', () => {
    const wrapper = mount(Container)
    expect(wrapper.classes()).toContain('ts-container--horizontal')
  })

  it('renders Header with height style', () => {
    const wrapper = mount(Header, { props: { height: 80 } })
    expect(wrapper.element.tagName).toBe('HEADER')
    expect(wrapper.attributes('style')).toContain('height: 80px')
  })

  it('renders Aside with width style', () => {
    const wrapper = mount(Aside, { props: { width: '200px' } })
    expect(wrapper.element.tagName).toBe('ASIDE')
    expect(wrapper.attributes('style')).toContain('width: 200px')
  })

  it('renders Main', () => {
    const wrapper = mount(Main, { slots: { default: () => 'main' } })
    expect(wrapper.element.tagName).toBe('MAIN')
    expect(wrapper.text()).toBe('main')
  })

  it('renders Footer with height style', () => {
    const wrapper = mount(Footer)
    expect(wrapper.element.tagName).toBe('FOOTER')
    expect(wrapper.attributes('style')).toContain('height: 60px')
  })
})

describe('Row', () => {
  it('applies justify and align classes', () => {
    const wrapper = mount(Row, { props: { justify: 'center', align: 'middle' } })
    expect(wrapper.classes()).toContain('ts-row')
    expect(wrapper.classes()).toContain('ts-row--justify-center')
    expect(wrapper.classes()).toContain('ts-row--align-middle')
  })

  it('applies gutter margins and child padding', () => {
    const wrapper = mount(Row, {
      props: { gutter: 20 },
      slots: { default: () => h(Col, { span: 12 }) },
    })
    expect(wrapper.attributes('style')).toContain('margin-left: -10px')
    expect(wrapper.find('.ts-col').attributes('style')).toContain('padding-left: 10px')
  })
})

describe('Col', () => {
  it('applies span class', () => {
    const wrapper = mount(Col, { props: { span: 8 } })
    expect(wrapper.classes()).toContain('ts-col-8')
  })

  it('applies offset, push and pull classes', () => {
    const wrapper = mount(Col, { props: { span: 6, offset: 2, push: 1, pull: 1 } })
    const cls = wrapper.classes()
    expect(cls).toContain('ts-col-offset-2')
    expect(cls).toContain('ts-col-push-1')
    expect(cls).toContain('ts-col-pull-1')
  })

  it('applies responsive number classes', () => {
    const wrapper = mount(Col, { props: { xs: 24, sm: 12, md: 8, lg: 6, xl: 4 } })
    const cls = wrapper.classes()
    expect(cls).toContain('ts-col-xs-24')
    expect(cls).toContain('ts-col-sm-12')
    expect(cls).toContain('ts-col-md-8')
    expect(cls).toContain('ts-col-lg-6')
    expect(cls).toContain('ts-col-xl-4')
  })

  it('applies responsive object classes', () => {
    const wrapper = mount(Col, { props: { sm: { span: 10, offset: 2 } } })
    const cls = wrapper.classes()
    expect(cls).toContain('ts-col-sm-10')
    expect(cls).toContain('ts-col-sm-offset-2')
  })
})