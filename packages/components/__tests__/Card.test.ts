import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Card } from '../src/card/Card'

describe('Card', () => {
  it('renders default slot content as body', () => {
    const wrapper = mount(Card, { slots: { default: 'Hello World' } })
    expect(wrapper.find('.ts-card').exists()).toBe(true)
    expect(wrapper.text()).toContain('Hello World')
  })

  it('header prop renders header', () => {
    const wrapper = mount(Card, { props: { header: 'Title' } })
    expect(wrapper.find('.ts-card__header').exists()).toBe(true)
    expect(wrapper.find('.ts-card__header').text()).toBe('Title')
  })

  it('header slot overrides header prop', () => {
    const wrapper = mount(Card, {
      props: { header: 'Prop Title' },
      slots: { header: 'Slot Title' },
    })
    expect(wrapper.find('.ts-card__header').text()).toBe('Slot Title')
  })

  it('footer prop renders footer', () => {
    const wrapper = mount(Card, { props: { footer: 'Footer Text' } })
    expect(wrapper.find('.ts-card__footer').exists()).toBe(true)
    expect(wrapper.find('.ts-card__footer').text()).toBe('Footer Text')
  })

  it('shadow mode applies classes', () => {
    const wrapper = mount(Card, { props: { shadow: 'always' } })
    expect(wrapper.classes()).toContain('ts-card--shadow-always')
  })

  it('bodyStyle applies inline style to body', () => {
    const wrapper = mount(Card, {
      props: { bodyStyle: { background: 'red' } },
      slots: { default: 'content' },
    })
    const body = wrapper.find('.ts-card__body')
    expect(body.attributes('style')).toContain('background')
  })

  it('border defaults to true and applies bordered class', () => {
    const wrapper = mount(Card)
    expect(wrapper.classes()).toContain('ts-card--bordered')
  })
})
