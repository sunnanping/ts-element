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

  it('select all on left then move to right', async () => {
    const wrapper = mount(Transfer, { props: { data: sampleData, modelValue: [] } })
    const leftSelectAll = wrapper.findAll('.ts-transfer__header input[type="checkbox"]')[0]
    await leftSelectAll.setValue(true)
    expect(wrapper.find('.ts-transfer__title').text()).toContain('5/5')

    await wrapper.findAll('.ts-transfer__btn')[0].trigger('click')
    const emitted = wrapper.emitted('update:modelValue')?.[0][0] as any[]
    expect(emitted.length).toBe(5)
  })

  it('select all again deselects everything on left', async () => {
    const wrapper = mount(Transfer, { props: { data: sampleData, modelValue: [] } })
    await wrapper.findAll('.ts-transfer__header input[type="checkbox"]')[0].setValue(true)
    await wrapper.findAll('.ts-transfer__header input[type="checkbox"]')[0].setValue(false)
    expect(wrapper.find('.ts-transfer__title').text()).toContain('0/5')
  })

  it('moves checked items back to left', async () => {
    const wrapper = mount(Transfer, {
      props: { data: sampleData, modelValue: [1, 2] },
    })
    const rightPanel = wrapper.findAll('.ts-transfer__panel')[1]
    await rightPanel.find('.ts-transfer__item').trigger('click')
    await wrapper.findAll('.ts-transfer__btn')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[2]])
  })

  it('select all on right and move back to left', async () => {
    const wrapper = mount(Transfer, {
      props: { data: sampleData, modelValue: [1, 2] },
    })
    await wrapper.findAll('.ts-transfer__header input[type="checkbox"]')[1].setValue(true)
    await wrapper.findAll('.ts-transfer__btn')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[]])
  })

  it('filters items using query input', async () => {
    const wrapper = mount(Transfer, {
      props: { data: sampleData, filterable: true, modelValue: [1] },
    })
    const filterInputs = wrapper.findAll('.ts-transfer__filter-input')
    await filterInputs[0].setValue('香')
    const leftPanel = wrapper.findAll('.ts-transfer__panel')[0]
    expect(leftPanel.findAll('.ts-transfer__item').length).toBe(1)
    expect(leftPanel.text()).toContain('香蕉')

    // 右侧过滤
    await filterInputs[1].setValue('不存在')
    const rightPanel = wrapper.findAll('.ts-transfer__panel')[1]
    expect(rightPanel.find('.ts-transfer__empty').exists()).toBe(true)
  })

  it('supports custom filterMethod', async () => {
    const filterMethod = vi.fn((query: string, item: any) => item.key === 2)
    const wrapper = mount(Transfer, {
      props: { data: sampleData, filterable: true, filterMethod, modelValue: [] },
    })
    await wrapper.findAll('.ts-transfer__filter-input')[0].setValue('x')
    expect(filterMethod).toHaveBeenCalled()
    const leftPanel = wrapper.findAll('.ts-transfer__panel')[0]
    expect(leftPanel.findAll('.ts-transfer__item').length).toBe(1)
  })

  it('supports unshift targetOrder when moving right', async () => {
    const wrapper = mount(Transfer, {
      props: { data: sampleData, modelValue: [1], targetOrder: 'unshift' },
    })
    const leftItem = wrapper.findAll('.ts-transfer__panel')[0].findAll('.ts-transfer__item')[0]
    await leftItem.trigger('click')
    await wrapper.findAll('.ts-transfer__btn')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[2, 1]])
  })

  it('does not move disabled items', async () => {
    const data = [
      { key: 1, label: 'A', disabled: true },
      { key: 2, label: 'B' },
    ]
    const wrapper = mount(Transfer, { props: { data, modelValue: [] } })
    const leftPanel = wrapper.findAll('.ts-transfer__panel')[0]
    await leftPanel.findAll('.ts-transfer__item')[0].trigger('click')
    expect(wrapper.findAll('.ts-transfer__btn')[0].attributes('disabled')).toBeDefined()
  })
})
