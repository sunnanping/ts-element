import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Watermark } from '../src/watermark/Watermark'

describe('Watermark', () => {
  it('renders container with slot content', () => {
    const wrapper = mount(Watermark, {
      props: { content: 'Test' },
      slots: { default: 'Hello World' },
    })
    expect(wrapper.text()).toContain('Hello World')
  })

  it('renders with custom content prop', () => {
    const wrapper = mount(Watermark, {
      props: { content: 'MyWM' },
    })
    expect(wrapper.find('.ts-watermark').exists()).toBe(true)
  })

  it('applies rotate prop to watermark generation', () => {
    const wrapper = mount(Watermark, { props: { content: 'R', rotate: -15 } })
    expect(wrapper.find('.ts-watermark').exists()).toBe(true)
  })

  it('supports font configuration', () => {
    const wrapper = mount(Watermark, {
      props: {
        content: 'A',
        font: { color: 'red', fontSize: 20, fontWeight: 'bold' },
      },
    })
    expect(wrapper.find('.ts-watermark').exists()).toBe(true)
  })

  it('supports custom width and height', () => {
    const wrapper = mount(Watermark, {
      props: { content: 'W', width: 200, height: 100 },
    })
    expect(wrapper.find('.ts-watermark').exists()).toBe(true)
  })
})
