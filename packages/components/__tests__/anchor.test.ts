import { describe, it, expect, beforeAll } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { Anchor, AnchorLink } from '../src/anchor/Anchor'

beforeAll(() => {
  ;(window as unknown as { scrollTo: () => void }).scrollTo = () => {}
})

const renderAnchor = (anchorProps: Record<string, unknown> = {}) =>
  mount(Anchor, {
    props: anchorProps,
    slots: {
      default: () => [
        h(AnchorLink, { href: '#sec1', title: 'Section 1' }),
        h(AnchorLink, { href: '#sec2', title: 'Section 2' }),
      ],
    },
  })

describe('Anchor', () => {
  it('renders anchor root and rail', () => {
    const wrapper = renderAnchor()
    expect(wrapper.classes()).toContain('ts-anchor')
    expect(wrapper.find('.ts-anchor__rail').exists()).toBe(true)
    expect(wrapper.find('.ts-anchor__marker').exists()).toBe(true)
  })

  it('renders links container and anchor links', () => {
    const wrapper = renderAnchor()
    expect(wrapper.find('.ts-anchor__links').exists()).toBe(true)
    expect(wrapper.findAll('.ts-anchor-link').length).toBe(2)
  })

  it('renders link title prop', () => {
    const wrapper = renderAnchor()
    expect(wrapper.findAll('.ts-anchor-link__title')[0].text()).toBe('Section 1')
  })

  it('applies custom class and style', () => {
    const wrapper = renderAnchor({ class: 'custom', style: 'color: blue' })
    expect(wrapper.classes()).toContain('custom')
    expect(wrapper.attributes('style')).toContain('color: blue')
  })

  it('scrolls to target and emits change on link click', async () => {
    const target = document.createElement('div')
    target.id = 'sec1'
    document.body.appendChild(target)
    const wrapper = renderAnchor()
    await nextTick()
    await wrapper.find('.ts-anchor-link').trigger('click')
    expect(wrapper.emitted('change')).toBeTruthy()
    expect(wrapper.emitted('change')![0]).toEqual(['#sec1'])
    document.body.removeChild(target)
  })

  it('does not emit change when target is missing', async () => {
    const wrapper = renderAnchor()
    await nextTick()
    await wrapper.find('.ts-anchor-link').trigger('click')
    expect(wrapper.emitted('change')).toBeFalsy()
  })

  it('renders link default slot content', async () => {
    const wrapper = mount(Anchor, {
      slots: {
        default: () => h(AnchorLink, { href: '#x' }, { default: () => 'Custom Link' }),
      },
    })
    expect(wrapper.text()).toContain('Custom Link')
  })

  it('resolves scroll container by selector', async () => {
    const container = document.createElement('div')
    container.id = 'anchor-container'
    document.body.appendChild(container)
    const wrapper = mount(Anchor, {
      props: { container: '#anchor-container' },
      slots: { default: () => h(AnchorLink, { href: '#sec' }) },
    })
    await nextTick()
    expect(wrapper.find('.ts-anchor').exists()).toBe(true)
    document.body.removeChild(container)
  })
})