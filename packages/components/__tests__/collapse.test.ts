import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, h } from 'vue'
import { Collapse, CollapseItem } from '../src/collapse/Collapse'

const render = (collapseProps: Record<string, unknown> = {}, itemProps: Record<string, unknown> = {}) =>
  mount(Collapse, {
    props: collapseProps,
    slots: {
      default: () => [
        h(CollapseItem, { name: 'a', title: 'Item A', ...itemProps }, { default: () => 'Content A' }),
        h(CollapseItem, { name: 'b', title: 'Item B' }, { default: () => 'Content B' }),
      ],
    },
  })

describe('Collapse', () => {
  it('renders root and items', () => {
    const wrapper = render()
    expect(wrapper.find('.ts-collapse').exists()).toBe(true)
    expect(wrapper.findAll('.ts-collapse-item').length).toBe(2)
  })

  it('applies border class by default', () => {
    const wrapper = render()
    expect(wrapper.classes()).toContain('ts-collapse--border')
  })

  it('removes border class when border=false', () => {
    const wrapper = render({ border: false })
    expect(wrapper.classes()).not.toContain('ts-collapse--border')
  })

  it('marks active item from modelValue', () => {
    const wrapper = render({ modelValue: ['a'] })
    const items = wrapper.findAll('.ts-collapse-item')
    expect(items[0].classes()).toContain('ts-collapse-item--active')
    expect(items[1].classes()).not.toContain('ts-collapse-item--active')
  })

  it('expands item on header click and emits', async () => {
    const wrapper = render({ modelValue: [] })
    await wrapper.findAll('.ts-collapse-item__header')[0].trigger('click')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([['a']])
    expect(wrapper.emitted('change')![0]).toEqual([['a']])
    expect(wrapper.findAll('.ts-collapse-item')[0].classes()).toContain('ts-collapse-item--active')
  })

  it('collapses active item on header click', async () => {
    const wrapper = render({ modelValue: ['a'] })
    await wrapper.findAll('.ts-collapse-item__header')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([[]])
  })

  it('accordion mode keeps single active item', async () => {
    const wrapper = render({ accordion: true, modelValue: ['a'] })
    await wrapper.findAll('.ts-collapse-item__header')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([['b']])
  })

  it('does not toggle disabled item', async () => {
    const wrapper = render({ modelValue: [] }, { disabled: true })
    await wrapper.findAll('.ts-collapse-item__header')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    expect(wrapper.findAll('.ts-collapse-item')[0].classes()).toContain('ts-collapse-item--disabled')
  })

  it('renders content slot', () => {
    const wrapper = render()
    expect(wrapper.text()).toContain('Content A')
    expect(wrapper.text()).toContain('Content B')
  })

  it('renders title slot overriding title prop', () => {
    const wrapper = mount(Collapse, {
      slots: {
        default: () =>
          h(CollapseItem, { name: 'x' }, { title: () => h('span', 'Custom Title'), default: () => 'body' }),
      },
    })
    expect(wrapper.text()).toContain('Custom Title')
  })
})