import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Steps, Step } from '../src/steps/Steps'

describe('Steps', () => {
  it('renders with horizontal direction class', () => {
    const wrapper = mount(Steps, {
      slots: {
        default: () => [
          h(Step, { title: 'One' }, { title: () => 'Step One' }),
          h(Step, { title: 'Two' }, { title: () => 'Step Two' }),
        ],
      },
    })
    expect(wrapper.find('.ts-steps').exists()).toBe(true)
    expect(wrapper.classes()).toContain('ts-steps--horizontal')
    expect(wrapper.findAll('.ts-step').length).toBe(2)
  })

  it('vertical direction', () => {
    const wrapper = mount(Steps, {
      props: { direction: 'vertical' },
      slots: {
        default: () => [
          h(Step, { title: 'A' }, { title: () => 'A' }),
        ],
      },
    })
    expect(wrapper.classes()).toContain('ts-steps--vertical')
  })

  it('active index sets status: active=process', () => {
    const wrapper = mount(Steps, {
      props: { active: 1 },
      slots: {
        default: () => [
          h(Step, {}, { title: () => 'First' }),
          h(Step, {}, { title: () => 'Second' }),
          h(Step, {}, { title: () => 'Third' }),
        ],
      },
    })
    const steps = wrapper.findAll('.ts-step')
    expect(steps[0].classes()).toContain('ts-step--finish')
    expect(steps[1].classes()).toContain('ts-step--process')
    expect(steps[2].classes()).toContain('ts-step--wait')
  })

  it('Step with explicit status overrides', () => {
    const wrapper = mount(Steps, {
      props: { active: 0 },
      slots: {
        default: () => [
          h(Step, { status: 'error' }, { title: () => 'Fail' }),
          h(Step, {}, { title: () => 'OK' }),
        ],
      },
    })
    const first = wrapper.findAll('.ts-step')[0]
    expect(first.classes()).toContain('ts-step--error')
  })

  it('custom processStatus and finishStatus', () => {
    const wrapper = mount(Steps, {
      props: { active: 1, processStatus: 'success', finishStatus: 'success' },
      slots: {
        default: () => [
          h(Step, {}, { title: () => 'Done' }),
          h(Step, {}, { title: () => 'Doing' }),
        ],
      },
    })
    const steps = wrapper.findAll('.ts-step')
    expect(steps[0].classes()).toContain('ts-step--success')
    expect(steps[1].classes()).toContain('ts-step--success')
  })

  it('simple mode applies class', () => {
    const wrapper = mount(Steps, {
      props: { simple: true },
      slots: {
        default: () => [h(Step, {}, { title: () => 'A' })],
      },
    })
    expect(wrapper.classes()).toContain('ts-steps--simple')
  })
})
