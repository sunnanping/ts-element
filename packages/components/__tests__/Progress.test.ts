import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Progress } from '../src/progress/Progress'

describe('Progress', () => {
  it('renders line type by default', () => {
    const wrapper = mount(Progress, { props: { percentage: 50 } })
    expect(wrapper.classes()).toContain('ts-progress--line')
  })

  it('shows correct percentage text', () => {
    const wrapper = mount(Progress, { props: { percentage: 75 } })
    expect(wrapper.text()).toContain('75%')
  })

  it('applies success status class at 100%', () => {
    const wrapper = mount(Progress, { props: { percentage: 100 } })
    expect(wrapper.classes()).toContain('ts-progress--success')
  })

  it('applies custom status', () => {
    const wrapper = mount(Progress, { props: { percentage: 30, status: 'exception' } })
    expect(wrapper.classes()).toContain('ts-progress--exception')
  })

  it('renders circle type with svg', () => {
    const wrapper = mount(Progress, { props: { type: 'circle', percentage: 50 } })
    expect(wrapper.find('svg').exists()).toBe(true)
    expect(wrapper.classes()).toContain('ts-progress--circle')
  })

  it('renders dashboard type', () => {
    const wrapper = mount(Progress, { props: { type: 'dashboard', percentage: 50 } })
    expect(wrapper.classes()).toContain('ts-progress--dashboard')
  })

  it('clamps percentage to 0-100', () => {
    const wrapper = mount(Progress, { props: { percentage: 150 } })
    expect(wrapper.text()).toContain('100%')
  })

  it('hides text when showText=false', () => {
    const wrapper = mount(Progress, { props: { percentage: 50, showText: false } })
    expect(wrapper.find('.ts-progress-text').exists()).toBe(false)
  })
})
