import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Timeline, TimelineItem } from '../src/timeline/Timeline'

describe('Timeline', () => {
  it('renders with default vertical direction', () => {
    const wrapper = mount(Timeline, {
      slots: {
        default: () => [
          h(TimelineItem, { timestamp: '2024-01-01' }, () => 'Event A'),
          h(TimelineItem, { timestamp: '2024-01-02' }, () => 'Event B'),
        ],
      },
    })
    expect(wrapper.find('.ts-timeline').exists()).toBe(true)
    expect(wrapper.classes()).toContain('ts-timeline--vertical')
    expect(wrapper.findAll('.ts-timeline-item').length).toBe(2)
  })

  it('mode "left" applies class', () => {
    const wrapper = mount(Timeline, {
      props: { mode: 'left' },
      slots: {
        default: () => [h(TimelineItem, { timestamp: 't' }, () => 'X')],
      },
    })
    expect(wrapper.classes()).toContain('ts-timeline--left')
  })

  it('mode "alternate" applies class', () => {
    const wrapper = mount(Timeline, {
      props: { mode: 'alternate' },
      slots: {
        default: () => [h(TimelineItem, { timestamp: 't' }, () => 'X')],
      },
    })
    expect(wrapper.classes()).toContain('ts-timeline--alternate')
  })

  it('mode "right" applies class', () => {
    const wrapper = mount(Timeline, {
      props: { mode: 'right' },
      slots: {
        default: () => [h(TimelineItem, { timestamp: 't' }, () => 'X')],
      },
    })
    expect(wrapper.classes()).toContain('ts-timeline--right')
  })

  it('horizontal direction', () => {
    const wrapper = mount(Timeline, {
      props: { direction: 'horizontal' },
      slots: {
        default: () => [h(TimelineItem, { timestamp: 't' }, () => 'X')],
      },
    })
    expect(wrapper.classes()).toContain('ts-timeline--horizontal')
    expect(wrapper.find('.ts-timeline-item--horizontal').exists()).toBe(true)
  })

  it('reverse reverses item order', () => {
    const wrapper = mount(Timeline, {
      props: { reverse: true },
      slots: {
        default: () => [
          h(TimelineItem, { timestamp: 'first' }, () => 'A'),
          h(TimelineItem, { timestamp: 'second' }, () => 'B'),
        ],
      },
    })
    // 反向后 B 的节点在前面（content 包含 timestamp+node+default slot）
    const contents = wrapper.findAll('.ts-timeline-item__content')
    expect(contents.length).toBe(2)
    // 原来 second -> reverse 后 index 0 就是 'second' 的 TimelineItem，内容是 'B'
    expect(contents[0].text()).toBe('B')
    expect(contents[1].text()).toBe('A')
  })

  it('TimelineItem with type success applies class', () => {
    const wrapper = mount(TimelineItem, {
      props: { type: 'success', timestamp: 'now' },
      slots: { default: 'Done' },
    })
    expect(wrapper.find('.ts-timeline-item__node--success').exists()).toBe(true)
  })

  it('TimelineItem hollow with color', () => {
    const wrapper = mount(TimelineItem, {
      props: { hollow: true, color: '#00f', timestamp: 't' },
      slots: { default: 'X' },
    })
    const node = wrapper.find('.ts-timeline-item__node')
    expect(node.classes()).toContain('is-hollow')
  })
})
