import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { TreeV2 } from '../src/tree-v2/TreeV2'

const sampleData = [
  {
    label: '根节点1',
    id: 1,
    children: [
      { label: '子节点1-1', id: 11 },
      { label: '子节点1-2', id: 12 },
    ],
  },
  { label: '根节点2', id: 2 },
]

function rowLabels(wrapper: ReturnType<typeof mount>): string[] {
  return wrapper.findAll('.ts-tree__label').map(el => el.text())
}

describe('TreeV2 lazy loading', () => {
  it('loads children and expands after resolve', async () => {
    let resolveFn: ((children: { label: string; id: number }[]) => void) | undefined
    const load = vi.fn((_node: unknown, resolve: (children: { label: string; id: number }[]) => void) => {
      resolveFn = resolve
    })

    const wrapper = mount(TreeV2, {
      props: {
        data: [{ label: '父节点', id: 1, isLeaf: false }],
        nodeKey: 'id',
        lazy: true,
        load,
      },
    })

    expect(wrapper.findAll('.ts-tree__node-row').length).toBe(1)

    await wrapper.find('.ts-tree__expand').trigger('click')
    await nextTick()

    expect(load).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.ts-tree__expand').classes()).toContain('is-loading')
    expect(wrapper.findAll('.ts-tree__node-row').length).toBe(1)

    resolveFn!([
      { label: '子节点A', id: 11 },
      { label: '子节点B', id: 12 },
    ])
    await nextTick()

    expect(wrapper.find('.ts-tree__expand').classes()).not.toContain('is-loading')
    expect(wrapper.findAll('.ts-tree__node-row').length).toBe(3)
    expect(wrapper.text()).toContain('子节点A')
    expect(wrapper.text()).toContain('子节点B')
  })

  it('does not request again for already loaded node', async () => {
    const load = vi.fn((_node: unknown, resolve: (children: { label: string; id: number }[]) => void) => {
      resolve([{ label: '子节点A', id: 11 }])
    })

    const wrapper = mount(TreeV2, {
      props: {
        data: [{ label: '父节点', id: 1, isLeaf: false }],
        nodeKey: 'id',
        lazy: true,
        load,
      },
    })

    await wrapper.find('.ts-tree__expand').trigger('click')
    await nextTick()
    expect(load).toHaveBeenCalledTimes(1)

    // 收起
    await wrapper.find('.ts-tree__expand').trigger('click')
    await nextTick()
    // 再次展开
    await wrapper.find('.ts-tree__expand').trigger('click')
    await nextTick()

    expect(load).toHaveBeenCalledTimes(1)
    expect(wrapper.findAll('.ts-tree__node-row').length).toBe(2)
  })
})

describe('TreeV2 filter', () => {
  it('keeps only matched nodes and their ancestors', async () => {
    const wrapper = mount(TreeV2, {
      props: {
        data: sampleData,
        nodeKey: 'id',
        filterNodeMethod: (query: string, node: Record<string, unknown>) =>
          String(node.label).includes(query),
      },
    })

    expect(rowLabels(wrapper)).toEqual(['根节点1', '根节点2'])

    ;(wrapper.vm as unknown as { filter: (q: string) => void }).filter('子节点1-1')
    await nextTick()

    expect(rowLabels(wrapper)).toEqual(['根节点1', '子节点1-1'])
    // 祖先自动展开
    expect(wrapper.findAll('.ts-tree__expand')[0].classes()).toContain('is-expanded')
  })

  it('restores original list after query is cleared', async () => {
    const wrapper = mount(TreeV2, {
      props: {
        data: sampleData,
        nodeKey: 'id',
        filterNodeMethod: (query: string, node: Record<string, unknown>) =>
          String(node.label).includes(query),
      },
    })

    const vm = wrapper.vm as unknown as { filter: (q: string) => void }

    vm.filter('子节点1-1')
    await nextTick()
    expect(rowLabels(wrapper)).toEqual(['根节点1', '子节点1-1'])

    vm.filter('')
    await nextTick()
    expect(rowLabels(wrapper)).toEqual(['根节点1', '根节点2'])
  })
})