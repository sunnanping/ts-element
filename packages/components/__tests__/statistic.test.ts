import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Statistic } from '../src/statistic/Statistic'

describe('Statistic', () => {
  it('renders value', () => {
    const wrapper = mount(Statistic, { props: { value: 100 } })
    expect(wrapper.find('.ts-statistic__content').text()).toBe('100')
  })

  it('renders title', () => {
    const wrapper = mount(Statistic, { props: { title: 'Total', value: 1 } })
    expect(wrapper.find('.ts-statistic__title').text()).toBe('Total')
  })

  it('renders prefix and suffix', () => {
    const wrapper = mount(Statistic, { props: { value: 12, prefix: '$', suffix: 'USD' } })
    expect(wrapper.find('.ts-statistic__prefix').text()).toBe('$')
    expect(wrapper.find('.ts-statistic__suffix').text()).toBe('USD')
  })

  it('formats with group separator', () => {
    const wrapper = mount(Statistic, { props: { value: 1234567 } })
    expect(wrapper.find('.ts-statistic__content').text()).toBe('1,234,567')
  })

  it('formats with custom group separator', () => {
    const wrapper = mount(Statistic, { props: { value: 1234567, groupSeparator: '.' } })
    expect(wrapper.find('.ts-statistic__content').text()).toBe('1.234.567')
  })

  it('formats with precision', () => {
    const wrapper = mount(Statistic, { props: { value: 1.5, precision: 2 } })
    expect(wrapper.find('.ts-statistic__content').text()).toBe('1.50')
  })

  it('formats with custom decimal separator', () => {
    const wrapper = mount(Statistic, { props: { value: 1.5, precision: 1, decimalSeparator: ',' } })
    expect(wrapper.find('.ts-statistic__content').text()).toBe('1,5')
  })

  it('renders non-numeric string as-is', () => {
    const wrapper = mount(Statistic, { props: { value: 'N/A' } })
    expect(wrapper.find('.ts-statistic__content').text()).toBe('N/A')
  })

  it('formats numeric string value', () => {
    const wrapper = mount(Statistic, { props: { value: '12345' } })
    expect(wrapper.find('.ts-statistic__content').text()).toBe('12,345')
  })

  it('handles negative numbers', () => {
    const wrapper = mount(Statistic, { props: { value: -12345 } })
    expect(wrapper.find('.ts-statistic__content').text()).toBe('-12,345')
  })

  it('renders slots for title and value', () => {
    const wrapper = mount(Statistic, {
      props: { value: 1 },
      slots: {
        title: () => h('span', 'SlotTitle'),
        prefix: () => h('span', 'P'),
        suffix: () => h('span', 'S'),
        default: () => h('span', 'CUSTOM'),
      },
    })
    expect(wrapper.find('.ts-statistic__title').text()).toBe('SlotTitle')
    expect(wrapper.find('.ts-statistic__prefix').text()).toBe('P')
    expect(wrapper.find('.ts-statistic__suffix').text()).toBe('S')
    expect(wrapper.find('.ts-statistic__content').text()).toBe('CUSTOM')
  })
})