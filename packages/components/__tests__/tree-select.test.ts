import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { TreeSelect } from '../src/tree-select/TreeSelect'

const data = [
  { value: '1', label: 'Node 1', children: [{ value: '1-1', label: 'Child 1' }] },
  { value: '2', label: 'Node 2' },
]

describe('TreeSelect', () => {
  it('renders root and placeholder', () => {
    const wrapper = mount(TreeSelect, { props: { data } })
    expect(wrapper.classes()).toContain('ts-tree-select')
    expect(wrapper.find('.ts-tree-select__placeholder').text()).toBe('请选择')
  })

  it('displays selected label for single value', () => {
    const wrapper = mount(TreeSelect, { props: { data, modelValue: '1' } })
    expect(wrapper.find('.ts-tree-select__placeholder').text()).toBe('Node 1')
  })

  it('opens popper and renders node rows', async () => {
    const wrapper = mount(TreeSelect, { props: { data } })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-tree-select__popper').exists()).toBe(true)
    expect(wrapper.findAll('.ts-tree-select__node-row').length).toBeGreaterThan(0)
  })

  it('renders expanded children initially', async () => {
    const wrapper = mount(TreeSelect, { props: { data } })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    await nextTick()
    expect(wrapper.text()).toContain('Child 1')
  })

  it('collapses node when expand arrow clicked', async () => {
    const wrapper = mount(TreeSelect, { props: { data } })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    await nextTick()
    const expand = wrapper.findAll('.ts-tree-select__expand')[0]
    await expand.trigger('click')
    await nextTick()
    expect(wrapper.text()).not.toContain('Child 1')
  })

  it('emits update:modelValue and change when selecting node', async () => {
    const wrapper = mount(TreeSelect, { props: { data } })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    await nextTick()
    const rows = wrapper.findAll('.ts-tree-select__node-row')
    await rows[rows.length - 1].trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['2'])
    expect(wrapper.emitted('change')![0]).toEqual(['2'])
  })

  it('renders multiple tags', () => {
    const wrapper = mount(TreeSelect, {
      props: { data, multiple: true, modelValue: ['1', '2'] },
    })
    expect(wrapper.findAll('.ts-tree-select__tag').length).toBe(2)
  })

  it('removes tag on tag close click', async () => {
    const wrapper = mount(TreeSelect, {
      props: { data, multiple: true, modelValue: ['1', '2'] },
    })
    await wrapper.find('.ts-tree-select__tag-close').trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([['2']])
  })

  it('emits undefined on clear', async () => {
    const wrapper = mount(TreeSelect, { props: { data, modelValue: '1', clearable: true } })
    await wrapper.find('.ts-tree-select__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([undefined])
  })

  it('filters nodes when filterable', async () => {
    const wrapper = mount(TreeSelect, { props: { data, filterable: true } })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    await nextTick()
    await wrapper.find('.ts-tree-select__search').setValue('Child')
    await nextTick()
    expect(wrapper.text()).toContain('Child 1')
    expect(wrapper.text()).not.toContain('Node 2')
  })

  it('does not open when disabled', async () => {
    const wrapper = mount(TreeSelect, { props: { data, disabled: true } })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-tree-select__popper').exists()).toBe(false)
    expect(wrapper.classes()).toContain('ts-tree-select--disabled')
  })

  it('renders checkboxes when showCheckbox', async () => {
    const wrapper = mount(TreeSelect, { props: { data, showCheckbox: true } })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    await nextTick()
    expect(wrapper.findAll('.ts-tree-select__checkbox').length).toBeGreaterThan(0)
  })

  it('shows empty text when data empty', async () => {
    const wrapper = mount(TreeSelect, { props: { data: [] } })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-tree-select__empty').exists()).toBe(true)
  })
})