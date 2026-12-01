import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Scrollbar } from '../src/scrollbar/Scrollbar'

describe('Scrollbar', () => {
  it('mounts successfully in jsdom (isClient=true)', () => {
    const wrapper = mount(Scrollbar, { slots: { default: 'scroll content' } })
    expect(wrapper.find('.ts-scrollbar').exists()).toBe(true)
  })

  it('renders native mode when prop is set', () => {
    const wrapper = mount(Scrollbar, { props: { native: true }, slots: { default: 'native content' } })
    expect(wrapper.classes()).toContain('ts-scrollbar--native')
  })

  it('applies height style', () => {
    const wrapper = mount(Scrollbar, { props: { height: '200px' }, slots: { default: 'content' } })
    const wrap = wrapper.find('.ts-scrollbar__wrap')
    expect(wrap.attributes('style')).toContain('height')
  })

  it('accepts number height', () => {
    const wrapper = mount(Scrollbar, { props: { height: 300 }, slots: { default: 'content' } })
    const wrap = wrapper.find('.ts-scrollbar__wrap')
    expect(wrap.attributes('style')).toContain('300px')
  })

  it('renders view div with slot content', () => {
    const wrapper = mount(Scrollbar, { slots: { default: 'my scrollable content' } })
    const view = wrapper.find('.ts-scrollbar__view')
    expect(view.text()).toBe('my scrollable content')
  })
})
