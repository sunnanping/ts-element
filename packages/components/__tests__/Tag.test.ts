import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Tag } from '../src/tag/Tag'

describe('Tag', () => {
  it('renders slot content', () => {
    const wrapper = mount(Tag, { slots: { default: 'Hello' } })
    expect(wrapper.text()).toContain('Hello')
  })

  it('applies type class', () => {
    const wrapper = mount(Tag, { props: { type: 'success' } })
    expect(wrapper.classes()).toContain('ts-tag--success')
  })

  it('applies effect class', () => {
    const wrapper = mount(Tag, { props: { effect: 'dark' } })
    expect(wrapper.classes()).toContain('ts-tag--dark')
  })

  it('applies hit class when hit=true', () => {
    const wrapper = mount(Tag, { props: { hit: true } })
    expect(wrapper.classes()).toContain('ts-tag--hit')
  })

  it('shows close icon when closable', () => {
    const wrapper = mount(Tag, { props: { closable: true } })
    expect(wrapper.find('.ts-tag__close').exists()).toBe(true)
  })

  it('emits close and hides on click close', async () => {
    const wrapper = mount(Tag, { props: { closable: true } })
    await wrapper.find('.ts-tag__close').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
    expect(wrapper.find('.ts-tag').exists()).toBe(false)
  })

  it('applies custom color style', () => {
    const wrapper = mount(Tag, { props: { color: '#ff0000' } })
    expect(wrapper.attributes('style')).toContain('background-color: rgb(255, 0, 0)')
  })

  it('applies size class', () => {
    const wrapper = mount(Tag, { props: { size: 'small' } })
    expect(wrapper.classes()).toContain('ts-tag--small')
  })
})
