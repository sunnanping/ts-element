import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Button } from '../src/button/Button'

describe('Button', () => {
  it('renders slot content', () => {
    const wrapper = mount(Button, { slots: { default: 'Click me' } })
    expect(wrapper.text()).toContain('Click me')
  })

  it('applies type class', () => {
    const wrapper = mount(Button, { props: { type: 'primary' } })
    expect(wrapper.classes()).toContain('ts-btn--primary')
  })

  it('emits click', async () => {
    const wrapper = mount(Button)
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(Button, { props: { disabled: true } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeFalsy()
  })

  it('shows loading icon when loading', () => {
    const wrapper = mount(Button, { props: { loading: true } })
    expect(wrapper.find('.ts-icon-loading').exists()).toBe(true)
  })

  it('applies disabled class', () => {
    const wrapper = mount(Button, { props: { disabled: true } })
    expect(wrapper.classes()).toContain('ts-btn--disabled')
  })

  it('applies size class', () => {
    const wrapper = mount(Button, { props: { size: 'small' } })
    expect(wrapper.classes()).toContain('ts-btn--small')
  })

  it('applies text button class', () => {
    const wrapper = mount(Button, { props: { text: true } })
    expect(wrapper.classes()).toContain('ts-btn--text')
  })
})
