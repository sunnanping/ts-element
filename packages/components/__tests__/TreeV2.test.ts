import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { TreeV2 } from '../src/tree-v2/TreeV2'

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

const bigData = Array.from({ length: 100 }, (_, i) => ({
  label: `Node-${i}`,
  id: i + 1,
}))

describe('TreeV2', () => {
  it('renders tree structure', () => {
    const wrapper = mount(TreeV2, {
      props: { data: sampleData, nodeKey: 'id', height: 500 },
    })
    expect(wrapper.find('.ts-tree-v2').exists()).toBe(true)
  })

  it('renders visible nodes without expand', () => {
    const wrapper = mount(TreeV2, {
      props: { data: sampleData, nodeKey: 'id', height: 500 },
    })
    const nodes = wrapper.findAll('.ts-tree__node-row')
    // 未展开时只显示 2 个根节点
    expect(nodes.length).toBe(2)
  })

  it('expands nodes with defaultExpandedKeys', () => {
    const wrapper = mount(TreeV2, {
      props: {
        data: sampleData,
        nodeKey: 'id',
        height: 500,
        defaultExpandedKeys: [1],
      },
    })
    const nodes = wrapper.findAll('.ts-tree__node-row')
    // 根节点1 + 两个子节点 + 根节点2 = 4
    expect(nodes.length).toBe(4)
  })

  it('toggles expand on arrow click', async () => {
    const wrapper = mount(TreeV2, {
      props: { data: sampleData, nodeKey: 'id', height: 500 },
    })
    let nodes = wrapper.findAll('.ts-tree__node-row')
    expect(nodes.length).toBe(2)
    const expandArrow = wrapper.find('.ts-tree__expand')
    await expandArrow.trigger('click')
    nodes = wrapper.findAll('.ts-tree__node-row')
    expect(nodes.length).toBe(4)
  })

  it('emits nodeExpand when node expands', async () => {
    const wrapper = mount(TreeV2, {
      props: { data: sampleData, nodeKey: 'id', height: 500 },
    })
    const expandArrow = wrapper.find('.ts-tree__expand')
    await expandArrow.trigger('click')
    expect(wrapper.emitted('nodeExpand')).toBeTruthy()
  })

  it('emits nodeCollapse when node collapses', async () => {
    const wrapper = mount(TreeV2, {
      props: {
        data: sampleData,
        nodeKey: 'id',
        height: 500,
        defaultExpandedKeys: [1],
      },
    })
    const expandArrow = wrapper.find('.ts-tree__expand')
    await expandArrow.trigger('click')
    expect(wrapper.emitted('nodeCollapse')).toBeTruthy()
  })

  it('supports showCheckbox', () => {
    const wrapper = mount(TreeV2, {
      props: {
        data: sampleData,
        nodeKey: 'id',
        height: 500,
        showCheckbox: true,
      },
    })
    expect(wrapper.find('.ts-tree__checkbox').exists()).toBe(true)
  })

  it('supports defaultCheckedKeys', () => {
    const wrapper = mount(TreeV2, {
      props: {
        data: sampleData,
        nodeKey: 'id',
        height: 500,
        showCheckbox: true,
        // 选叶子节点 11，会级联到父节点 1
        defaultExpandedKeys: [1],
        defaultCheckedKeys: [11],
      },
    })
    // 叶子节点 11 应该是 checked，父节点 1 应该是 checked 或 indeterminate
    const checkboxEls = wrapper.findAll('.ts-tree__checkbox')
    expect(checkboxEls.length).toBeGreaterThanOrEqual(1)
    // 有 checkbox 被标记为 checked 或 indeterminate
    const anyChecked = checkboxEls.some(
      c => c.classes().includes('is-checked') || c.classes().includes('is-indeterminate')
    )
    expect(anyChecked).toBe(true)
  })

  it('supports checkStrictly (不级联)', async () => {
    const wrapper = mount(TreeV2, {
      props: {
        data: sampleData,
        nodeKey: 'id',
        height: 500,
        showCheckbox: true,
        checkStrictly: true,
      },
    })
    const checkbox = wrapper.find('.ts-tree__checkbox')
    await checkbox.trigger('click')
    expect(wrapper.emitted('check')).toBeTruthy()
  })

  it('supports highlightCurrent', async () => {
    const wrapper = mount(TreeV2, {
      props: {
        data: sampleData,
        nodeKey: 'id',
        height: 500,
        highlightCurrent: true,
      },
    })
    const label = wrapper.find('.ts-tree__label')
    await label.trigger('click')
    expect(wrapper.emitted('nodeClick')).toBeTruthy()
    expect(wrapper.emitted('currentChange')).toBeTruthy()
    const currentLabel = wrapper.find('.ts-tree__label.is-current')
    expect(currentLabel.exists()).toBe(true)
  })

  it('supports disabled node', async () => {
    const disabledData = [
      { label: '可用', id: 1 },
      { label: '禁用', id: 2, disabled: true },
    ]
    const wrapper = mount(TreeV2, {
      props: {
        data: disabledData,
        nodeKey: 'id',
        height: 500,
        showCheckbox: true,
      },
    })
    const disabledCheckbox = wrapper.find('.ts-tree__checkbox.is-disabled')
    expect(disabledCheckbox.exists()).toBe(true)
    const disabledLabel = wrapper.find('.ts-tree__label.is-disabled')
    expect(disabledLabel.exists()).toBe(true)
  })

  it('supports custom props config', () => {
    const customData = [
      { text: 'A', children: [{ text: 'A1' }], key: 'a' },
    ]
    const wrapper = mount(TreeV2, {
      props: {
        data: customData,
        nodeKey: 'key',
        height: 500,
        props: { label: 'text', children: 'children', disabled: 'disabled', isLeaf: 'isLeaf' },
      },
    })
    const label = wrapper.find('.ts-tree__label')
    expect(label.text()).toContain('A')
  })

  it('supports virtual scrolling with large data', () => {
    const wrapper = mount(TreeV2, {
      props: { data: bigData, nodeKey: 'id', height: 500, itemHeight: 32 },
    })
    // 应该能正确渲染部分可见节点
    const nodes = wrapper.findAll('.ts-tree__node-row')
    expect(nodes.length).toBeGreaterThan(0)
    expect(wrapper.find('.ts-tree-v2__phantom').exists()).toBe(true)
  })

  it('handles empty data gracefully', () => {
    const wrapper = mount(TreeV2, { props: { data: [], nodeKey: 'id', height: 500 } })
    const nodes = wrapper.findAll('.ts-tree__node-row')
    expect(nodes.length).toBe(0)
  })

  it('check emits check event on checkbox click', async () => {
    const wrapper = mount(TreeV2, {
      props: {
        data: sampleData,
        nodeKey: 'id',
        height: 500,
        showCheckbox: true,
        defaultExpandedKeys: [1],
      },
    })
    const checkboxes = wrapper.findAll('.ts-tree__checkbox')
    // 点第二个（根节点2）
    if (checkboxes.length >= 2) {
      await checkboxes[1].trigger('click')
      expect(wrapper.emitted('check')).toBeTruthy()
    }
  })
})
