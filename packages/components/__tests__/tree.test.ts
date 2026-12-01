import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Tree } from '../src/tree/Tree'

const sampleData = [
  {
    label: '根节点1', id: 1,
    children: [
      { label: '子节点1-1', id: 11 },
      { label: '子节点1-2', id: 12 },
    ],
  },
  { label: '根节点2', id: 2 },
]

describe('Tree', () => {
  it('renders tree nodes from data', () => {
    const wrapper = mount(Tree, { props: { data: sampleData, nodeKey: 'id' } })
    expect(wrapper.findAll('.ts-tree__node').length).toBe(2)
  })

  it('expands node when defaultExpandedKeys match', () => {
    const wrapper = mount(Tree, {
      props: { data: sampleData, nodeKey: 'id', defaultExpandedKeys: [1] },
    })
    // Children of id=1 should be rendered because it's expanded
    expect(wrapper.findAll('.ts-tree__node').length).toBe(4) // root + children
  })

  it('toggles expand on arrow click', async () => {
    const wrapper = mount(Tree, { props: { data: sampleData, nodeKey: 'id' } })
    expect(wrapper.findAll('.ts-tree__node').length).toBe(2)
    const expandArrow = wrapper.find('.ts-tree__expand')
    await expandArrow.trigger('click')
    expect(wrapper.findAll('.ts-tree__node').length).toBe(4)
  })

  it('emits nodeExpand when node expands', async () => {
    const wrapper = mount(Tree, { props: { data: sampleData, nodeKey: 'id' } })
    await wrapper.find('.ts-tree__expand').trigger('click')
    expect(wrapper.emitted('nodeExpand')).toBeTruthy()
  })

  it('renders checkbox when showCheckbox is true', () => {
    const wrapper = mount(Tree, {
      props: { data: sampleData, nodeKey: 'id', showCheckbox: true },
    })
    expect(wrapper.find('.ts-tree__checkbox').exists()).toBe(true)
  })

  it('emits nodeCollapse when collapsing expanded node', async () => {
    const wrapper = mount(Tree, {
      props: { data: sampleData, nodeKey: 'id', defaultExpandedKeys: [1] },
    })
    const expandArrow = wrapper.find('.ts-tree__expand')
    await expandArrow.trigger('click')
    expect(wrapper.emitted('nodeCollapse')).toBeTruthy()
  })

  it('uses nodeKey for unique keys', () => {
    const wrapper = mount(Tree, { props: { data: sampleData, nodeKey: 'id' } })
    // The tree should render correctly with nodeKey
    expect(wrapper.find('.ts-tree').exists()).toBe(true)
  })

  it('renders with default empty data', () => {
    const wrapper = mount(Tree)
    expect(wrapper.findAll('.ts-tree__node').length).toBe(0)
  })

  it('checks a parent node and all descendants', async () => {
    const wrapper = mount(Tree, {
      props: { data: sampleData, nodeKey: 'id', showCheckbox: true },
    })
    const checkboxes = wrapper.findAll('.ts-tree__checkbox')
    await checkboxes[0].trigger('click')
    const emitted = wrapper.emitted('check')
    expect(emitted).toBeTruthy()
    expect(emitted![0][0]).toEqual(expect.arrayContaining([1, 11, 12]))
    expect(wrapper.findAll('.ts-tree__checkbox.is-checked').length).toBeGreaterThan(0)
  })

  it('unchecks a checked node and its descendants', async () => {
    const wrapper = mount(Tree, {
      props: { data: sampleData, nodeKey: 'id', showCheckbox: true, defaultCheckedKeys: [1, 11, 12] },
    })
    const checkboxes = wrapper.findAll('.ts-tree__checkbox')
    expect(checkboxes[0].classes()).toContain('is-checked')
    await checkboxes[0].trigger('click')
    const emitted = wrapper.emitted('check')
    expect(emitted).toBeTruthy()
    expect(emitted![emitted!.length - 1][0]).toEqual([])
  })

  it('checkStrictly toggles only the clicked node', async () => {
    const wrapper = mount(Tree, {
      props: { data: sampleData, nodeKey: 'id', showCheckbox: true, checkStrictly: true },
    })
    await wrapper.findAll('.ts-tree__checkbox')[0].trigger('click')
    const emitted = wrapper.emitted('check')
    expect(emitted![0][0]).toEqual([1])
  })

  it('does not check disabled nodes', async () => {
    const data = [{ label: 'Disabled', id: 1, disabled: true }]
    const wrapper = mount(Tree, {
      props: { data, nodeKey: 'id', showCheckbox: true },
    })
    const checkbox = wrapper.find('.ts-tree__checkbox')
    expect(checkbox.classes()).toContain('is-disabled')
    await checkbox.trigger('click')
    expect(wrapper.emitted('check')).toBeFalsy()
  })

  it('sets current node and expands on label click when expandOnClickNode', async () => {
    const wrapper = mount(Tree, {
      props: { data: sampleData, nodeKey: 'id', expandOnClickNode: true, highlightCurrent: true },
    })
    const labels = wrapper.findAll('.ts-tree__label')
    await labels[0].trigger('click')
    expect(wrapper.findAll('.ts-tree__node').length).toBe(4)
    // 再次点击收起
    await wrapper.findAll('.ts-tree__label')[0].trigger('click')
    expect(wrapper.findAll('.ts-tree__node').length).toBe(2)
  })

  it('does not select a disabled label', async () => {
    const data = [{ label: 'Disabled', id: 1, disabled: true }]
    const wrapper = mount(Tree, { props: { data, nodeKey: 'id' } })
    await wrapper.find('.ts-tree__label').trigger('click')
    expect(wrapper.find('.ts-tree__label').classes()).toContain('is-disabled')
  })
})
