import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Alert } from '../src/alert/Alert'

describe('Alert', () => {
  it('renders title', () => {
    const wrapper = mount(Alert, { props: { title: 'Warning!' } })
    expect(wrapper.text()).toContain('Warning!')
  })

  it('applies type class', () => {
    const wrapper = mount(Alert, { props: { type: 'success' } })
    expect(wrapper.classes()).toContain('ts-alert--success')
  })

  it('shows icon when showIcon=true', () => {
    const wrapper = mount(Alert, { props: { showIcon: true } })
    expect(wrapper.find('.ts-alert__icon').exists()).toBe(true)
  })

  it('hides icon by default', () => {
    const wrapper = mount(Alert)
    expect(wrapper.find('.ts-alert__icon').exists()).toBe(false)
  })

  it('shows close button by default', () => {
    const wrapper = mount(Alert)
    expect(wrapper.find('.ts-alert__close').exists()).toBe(true)
  })

  it('hides close button when closable=false', () => {
    const wrapper = mount(Alert, { props: { closable: false } })
    expect(wrapper.find('.ts-alert__close').exists()).toBe(false)
  })

  it('emits close and hides on click close', async () => {
    const wrapper = mount(Alert)
    await wrapper.find('.ts-alert__close').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
    expect(wrapper.find('.ts-alert').exists()).toBe(false)
  })

  it('applies banner class', () => {
    const wrapper = mount(Alert, { props: { banner: true } })
    expect(wrapper.classes()).toContain('ts-alert--banner')
  })

  it('applies role="alert"', () => {
    const wrapper = mount(Alert)
    expect(wrapper.attributes('role')).toBe('alert')
  })

  it('renders description', () => {
    const wrapper = mount(Alert, {
      props: { title: 'Title', description: 'desc text' },
    })
    expect(wrapper.find('.ts-alert__description').exists()).toBe(true)
  })
})
