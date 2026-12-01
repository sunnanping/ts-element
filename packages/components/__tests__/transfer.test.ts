import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { Transfer } from '../src/transfer/Transfer'

const sampleData = [
  { key: 1, label: '苹果' },
  { key: 2, label: '香蕉' },
  { key: 3, label: '西瓜' },
  { key: 4, label: '葡萄' },
  { key: 5, label: '橙子' },
]

describe('Transfer', () => {
  it('renders source and target panels', () => {
    const wrapper = mount(Transfer, { props: { data: sampleData } })
    expect(wrapper.findAll('.ts-transfer__panel').length).toBe(2)
  })

  it('shows data items on source side initially', () => {
    const wrapper = mount(Transfer, { props: { data: sampleData, modelValue: [] } })
    const leftList = wrapper.findAll('.ts-transfer__panel')[0]
    expect(leftList.findAll('.ts-transfer__item').length).toBe(5)
  })

  it('shows checked titles counter', () => {
    const wrapper = mount(Transfer, { props: { data: sampleData, modelValue: [] } })
    expect(wrapper.text()).toContain('0/5')
  })

  it('renders filter inputs when filterable', () => {
    const wrapper = mount(Transfer, { props: { data: sampleData, filterable: true } })
    expect(wrapper.findAll('.ts-transfer__filter-input').length).toBe(2)
  })

  it('moves items to target after selection and click move button', async () => {
    const wrapper = mount(Transfer, { props: { data: sampleData, modelValue: [] } })
    // Click first item to select
    const firstItem = wrapper.findAll('.ts-transfer__panel')[0].find('.ts-transfer__item')
    await firstItem.trigger('click')
    // Click move right button
    const moveRight = wrapper.findAll('.ts-transfer__btn')[0]
    await moveRight.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    const emitted = wrapper.emitted('update:modelValue')![0][0] as any[]
    expect(emitted.length).toBeGreaterThanOrEqual(1)
  })

  it('applies titles prop to headers', () => {
    const wrapper = mount(Transfer, {
      props: { data: sampleData, titles: ['待选', '已选'] },
    })
    const titles = wrapper.findAll('.ts-transfer__title')
    expect(titles[0].text()).toContain('待选')
    expect(titles[1].text()).toContain('已选')
  })
})
