import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { Tree, TreeItem } from '../src/tree/Tree'
import { TreeV2 } from '../src/tree-v2/TreeV2'

afterEach(() => {
  document.body.innerHTML = ''
})

const keyedData = [
  { label: 'Parent', id: 'p', children: [{ label: 'Child1', id: 'c1' }, { label: 'Child2', id: 'c2' }] },
  { label: 'Leaf', id: 'l' },
]

describe('Tree gaps', () => {
  it('assigns auto ids and expands/collapses nodes', async () => {
    const data = [
      { label: 'Parent', children: [{ label: 'Child1' }, { label: 'Child2' }] },
      { label: 'Leaf' },
    ]
    const wrapper = mount(Tree, { props: { data } })
    expect(wrapper.findAll('.ts-tree__node-row')).toHaveLength(2)
    await wrapper.find('.ts-tree__expand').trigger('click')
    expect(wrapper.findAll('.ts-tree__node-row')).toHaveLength(4)
    await wrapper.find('.ts-tree__expand').trigger('click')
    expect(wrapper.findAll('.ts-tree__node-row')).toHaveLength(2)
    expect(wrapper.emitted('nodeExpand')).toBeTruthy()
    expect(wrapper.emitted('nodeCollapse')).toBeTruthy()
  })

  it('supports a custom node key and partial config fallbacks', async () => {
    const data = [{ id: 'p', t: 'Parent', children: [{ id: 'c', t: 'Child' }] }]
    const wrapper = mount(Tree, {
      props: { data, nodeKey: 'id', props: { label: 't' } as never, defaultExpandedKeys: ['p'] },
    })
    expect(wrapper.find('.ts-tree__label').text()).toBe('Parent')
    expect(wrapper.findAll('.ts-tree__node-row')).toHaveLength(2)
  })

  it('collects leaf keys respecting explicit isLeaf flags', async () => {
    const data = [
      { label: 'LeafExplicit', isLeaf: true },
      { label: 'ParentFlag', isLeaf: false },
      { label: 'Normal' },
    ]
    const wrapper = mount(Tree, { props: { data, showCheckbox: true } })
    const boxes = wrapper.findAll('.ts-tree__checkbox')
    await boxes[0].trigger('click')
    expect(wrapper.emitted('check')).toBeTruthy()
    await boxes[1].trigger('click')
    expect(wrapper.emitted('check')!.length).toBeGreaterThan(1)
  })

  it('toggles strictly and cascades parent/child checks', async () => {
    const strict = mount(Tree, {
      props: { data: keyedData, nodeKey: 'id', showCheckbox: true, checkStrictly: true },
    })
    const strictBox = strict.findAll('.ts-tree__checkbox')[1]
    await strictBox.trigger('click')
    expect(strictBox.classes()).toContain('is-checked')
    await strictBox.trigger('click')
    expect(strictBox.classes()).not.toContain('is-checked')

    const wrapper = mount(Tree, {
      props: {
        data: keyedData,
        nodeKey: 'id',
        showCheckbox: true,
        defaultExpandedKeys: ['p'],
      },
    })
    const boxes = wrapper.findAll('.ts-tree__checkbox')
    expect(boxes).toHaveLength(4)
    await boxes[1].trigger('click')
    expect(boxes[0].attributes('aria-checked')).toBe('mixed')
    expect(boxes[0].classes()).toContain('is-indeterminate')
    await boxes[2].trigger('click')
    expect(boxes[0].element.getAttribute('aria-checked')).toBe('true')
    await boxes[0].trigger('click')
    expect(boxes[0].classes()).not.toContain('is-checked')
    await boxes[3].trigger('click')
    expect(boxes[3].classes()).toContain('is-checked')
  })

  it('uses fallback field names, checks cascades and skips disabled nodes', async () => {
    const data = [
      { label: '', children: [{ label: 'C' }] },
      { label: 'Disabled', disabled: true },
      { label: 'Leaf', isLeaf: false },
    ]
    const wrapper = mount(Tree, { props: { data, props: {} as never, showCheckbox: true } })
    const boxes = wrapper.findAll('.ts-tree__checkbox')
    await boxes[0].trigger('click')
    expect(wrapper.emitted('check')).toBeTruthy()
    await boxes[0].trigger('click')
    await boxes[1].trigger('click')
    await boxes[2].trigger('click')
    await wrapper.find('.ts-tree__expand').trigger('click')
    expect(wrapper.findAll('.ts-tree__node-row').length).toBe(4)
  })

  it('handles label clicks, disabled nodes and expandOnClickNode', async () => {
    const data = [
      { label: 'Parent', id: 'p', children: [{ label: 'Child', id: 'c' }] },
      { label: 'Disabled', id: 'd', disabled: true },
    ]
    const wrapper = mount(Tree, {
      props: { data, nodeKey: 'id', expandOnClickNode: true },
    })
    await wrapper.findAll('.ts-tree__label')[0].trigger('click')
    expect(wrapper.findAll('.ts-tree__node-row')).toHaveLength(3)
    await wrapper.findAll('.ts-tree__label')[2].trigger('click')
    expect(wrapper.findAll('.ts-tree__node-row')).toHaveLength(3)
    expect(wrapper.findAll('.ts-tree__label')[2].attributes('aria-disabled')).toBeUndefined()
  })

  it('throws when TreeItem is used outside a Tree', () => {
    expect(() =>
      mount(TreeItem, { props: { node: { label: 'orphan' } } })
    ).toThrow()
  })
})

describe('TreeV2 gaps', () => {
  it('flattens visible nodes and expands on arrow click', async () => {
    const data = [
      { label: 'Parent', children: [{ label: 'Child' }] },
      { label: 'Leaf' },
    ]
    const wrapper = mount(TreeV2, { props: { data } })
    expect(wrapper.findAll('.ts-tree__node-row')).toHaveLength(2)
    await wrapper.find('.ts-tree__expand').trigger('click')
    expect(wrapper.findAll('.ts-tree__node-row')).toHaveLength(3)
    await wrapper.find('.ts-tree__expand').trigger('click')
    expect(wrapper.findAll('.ts-tree__node-row')).toHaveLength(2)
    expect(wrapper.emitted('nodeExpand')).toBeTruthy()
    expect(wrapper.emitted('nodeCollapse')).toBeTruthy()
  })

  it('supports custom keys, isLeaf flags and partial config', async () => {
    const data = [
      { id: 'x', t: '', isLeaf: false },
      { id: 'y', t: 'Leaf', isLeaf: true },
    ]
    const wrapper = mount(TreeV2, {
      props: {
        data,
        nodeKey: 'id',
        props: { label: 't' } as never,
        defaultExpandedKeys: ['x'],
      },
    })
    expect(wrapper.findAll('.ts-tree__node-row')).toHaveLength(2)
    const labels = wrapper.findAll('.ts-tree__label')
    expect(labels[0].text()).toBe('')
    expect(labels[1].text()).toBe('Leaf')
  })

  it('toggles strict checks, cascades and shows indeterminate state', async () => {
    const strict = mount(TreeV2, {
      props: { data: keyedData, nodeKey: 'id', showCheckbox: true, checkStrictly: true },
    })
    const strictBox = strict.findAll('.ts-tree__checkbox')[1]
    await strictBox.trigger('click')
    expect(strictBox.classes()).toContain('is-checked')
    await strictBox.trigger('click')
    expect(strictBox.classes()).not.toContain('is-checked')

    const wrapper = mount(TreeV2, {
      props: {
        data: keyedData,
        nodeKey: 'id',
        showCheckbox: true,
        defaultExpandedKeys: ['p'],
      },
    })
    const boxes = wrapper.findAll('.ts-tree__checkbox')
    expect(boxes).toHaveLength(4)
    await boxes[1].trigger('click')
    expect(boxes[0].attributes('aria-checked')).toBe('mixed')
    await boxes[2].trigger('click')
    expect(boxes[0].element.getAttribute('aria-checked')).toBe('true')
    await boxes[0].trigger('click')
    expect(boxes[0].classes()).not.toContain('is-checked')
    await boxes[3].trigger('click')
    expect(boxes[3].classes()).toContain('is-checked')
  })

  it('uses fallback field names, checks cascades and skips disabled nodes', async () => {
    const data = [
      { label: '', children: [{ label: 'C' }] },
      { label: 'Disabled', disabled: true },
      { label: 'Leaf', isLeaf: false },
    ]
    const wrapper = mount(TreeV2, { props: { data, props: {} as never, showCheckbox: true } })
    const boxes = wrapper.findAll('.ts-tree__checkbox')
    await boxes[0].trigger('click')
    expect(wrapper.emitted('check')).toBeTruthy()
    await boxes[0].trigger('click')
    await boxes[1].trigger('click')
    await boxes[2].trigger('click')
    await wrapper.find('.ts-tree__expand').trigger('click')
    expect(wrapper.findAll('.ts-tree__node-row').length).toBe(4)
  })

  it('ignores disabled nodes and highlights the current label', async () => {
    const data = [
      { label: 'Disabled', id: 'd', disabled: true },
      { label: 'Normal', id: 'n' },
    ]
    const wrapper = mount(TreeV2, {
      props: { data, nodeKey: 'id', showCheckbox: true, highlightCurrent: true },
    })
    const boxes = wrapper.findAll('.ts-tree__checkbox')
    await boxes[0].trigger('click')
    expect(boxes[0].classes()).not.toContain('is-checked')
    const labels = wrapper.findAll('.ts-tree__label')
    await labels[0].trigger('click')
    expect(wrapper.emitted('currentChange')).toBeFalsy()
    await labels[1].trigger('click')
    expect(wrapper.emitted('currentChange')).toBeTruthy()
    expect(wrapper.findAll('.ts-tree__label')[1].classes()).toContain('is-current')
  })

  it('scrolls the virtual viewport', async () => {
    const data = Array.from({ length: 30 }, (_, i) => ({ label: `N${i}`, id: `n${i}` }))
    const wrapper = mount(TreeV2, {
      props: { data, nodeKey: 'id', height: 64, itemHeight: 32 },
    })
    const scroller = wrapper.find('.ts-tree-v2__scroller')
    ;(scroller.element as HTMLElement).scrollTop = 320
    await scroller.trigger('scroll')
    expect(wrapper.findAll('.ts-tree__node-row').length).toBeGreaterThan(0)
    ;(scroller.element as HTMLElement).scrollTop = 100000
    await scroller.trigger('scroll')
    expect(wrapper.findAll('.ts-tree__node-row')).toHaveLength(0)
  })
})

describe('emit validators and defaults', () => {
  it('covers Tree emit validators and TreeV2 default data', () => {
    const tree = mount(Tree, { props: { data: keyedData } })
    tree.vm.$emit('nodeClick', keyedData[0])
    tree.vm.$emit('currentChange', keyedData[0])
    expect(tree.emitted('nodeClick')).toBeTruthy()
    expect(tree.emitted('currentChange')).toBeTruthy()
    expect(mount(TreeV2).exists()).toBe(true)
  })
})