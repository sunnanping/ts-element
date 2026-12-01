import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Descriptions, DescriptionsItem } from '../src/descriptions/Descriptions'

describe('Descriptions', () => {
  it('renders with default props', () => {
    const wrapper = mount(Descriptions, { slots: { default: 'hello' } })
    expect(wrapper.find('.ts-descriptions').exists()).toBe(true)
  })

  it('horizontal direction renders labels and content', () => {
    const wrapper = mount(Descriptions, {
      slots: {
        default: () => [
          h(DescriptionsItem as any, { label: 'Name' }, () => 'Alice'),
          h(DescriptionsItem as any, { label: 'Age' }, () => '30'),
        ],
      },
    })
    expect(wrapper.find('.ts-descriptions').exists()).toBe(true)
    expect(wrapper.text()).toContain('Name')
    expect(wrapper.text()).toContain('Alice')
    expect(wrapper.text()).toContain('Age')
  })

  it('vertical direction applies class', () => {
    const wrapper = mount(Descriptions, {
      props: { direction: 'vertical' },
      slots: {
        default: () => [
          h(DescriptionsItem as any, { label: 'X' }, () => 'Y'),
        ],
      },
    })
    expect(wrapper.classes()).toContain('ts-descriptions--vertical')
  })

  it('border applies bordered class', () => {
    const wrapper = mount(Descriptions, {
      props: { border: true },
      slots: {
        default: () => [
          h(DescriptionsItem as any, { label: 'A' }, () => 'B'),
        ],
      },
    })
    expect(wrapper.classes()).toContain('ts-descriptions--bordered')
    expect(wrapper.find('.ts-descriptions__table--bordered').exists()).toBe(true)
  })

  it('size applies size class', () => {
    const wrapper = mount(Descriptions, { props: { size: 'small' } })
    expect(wrapper.classes()).toContain('ts-descriptions--small')
  })

  it('column prop works', () => {
    const wrapper = mount(Descriptions, { props: { column: 2 } })
    expect(wrapper.props('column')).toBe(2)
  })

  it('title prop renders title row', () => {
    const wrapper = mount(Descriptions, {
      props: { title: 'User Info' },
      slots: {
        default: () => [
          h(DescriptionsItem as any, { label: 'A' }, () => 'B'),
        ],
      },
    })
    expect(wrapper.find('.ts-descriptions__title').text()).toBe('User Info')
  })

  it('DescriptionsItem renders content', () => {
    const wrapper = mount(DescriptionsItem, { slots: { default: 'hello' } })
    expect(wrapper.find('.ts-descriptions-item').exists()).toBe(true)
    expect(wrapper.text()).toContain('hello')
  })
})
