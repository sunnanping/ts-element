import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Splitter, SplitterPane } from '../src/splitter/Splitter'

describe('Splitter', () => {
  it('renders horizontal layout by default', () => {
    const wrapper = mount(Splitter, {
      slots: {
        default: () => [
          h(SplitterPane, { size: 40 }, () => 'A'),
          h(SplitterPane, { size: 60 }, () => 'B'),
        ],
      },
    })
    expect(wrapper.classes()).toContain('ts-splitter--horizontal')
  })

  it('renders vertical layout when layout prop is vertical', () => {
    const wrapper = mount(Splitter, {
      props: { layout: 'vertical' },
      slots: {
        default: () => [
          h(SplitterPane, { size: 40 }, () => 'Top'),
          h(SplitterPane, { size: 60 }, () => 'Bottom'),
        ],
      },
    })
    expect(wrapper.classes()).toContain('ts-splitter--vertical')
  })

  it('renders panes and bar between them', () => {
    const wrapper = mount(Splitter, {
      slots: {
        default: () => [
          h(SplitterPane, { size: 50 }, () => 'One'),
          h(SplitterPane, { size: 50 }, () => 'Two'),
        ],
      },
    })
    expect(wrapper.findAll('.ts-splitter-pane').length).toBe(2)
    expect(wrapper.find('.ts-splitter-bar').exists()).toBe(true)
  })

  it('supports more than two panes', () => {
    const wrapper = mount(Splitter, {
      slots: {
        default: () => [
          h(SplitterPane, { size: 33 }, () => 'A'),
          h(SplitterPane, { size: 34 }, () => 'B'),
          h(SplitterPane, { size: 33 }, () => 'C'),
        ],
      },
    })
    expect(wrapper.findAll('.ts-splitter-pane').length).toBe(3)
    expect(wrapper.findAll('.ts-splitter-bar').length).toBe(2)
  })

  it('pane can be collapsed with collapseOnClickBar', async () => {
    const wrapper = mount(Splitter, {
      props: { collapseOnClickBar: true },
      slots: {
        default: () => [
          h(SplitterPane, { size: 50 }, () => 'A'),
          h(SplitterPane, { size: 50, collapsible: true }, () => 'B'),
        ],
      },
    })
    expect(wrapper.findAll('.ts-splitter-pane').length).toBe(2)
    const bar = wrapper.find('.ts-splitter-bar')
    await bar.trigger('click')
    expect(wrapper.emitted('collapse')).toBeTruthy()
  })
})
