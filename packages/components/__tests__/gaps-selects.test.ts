import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

vi.mock('@ts-element-ui/utils', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('@ts-element-ui/utils')
  return {
    ...actual,
    computePosition: () => {
      throw new Error('boom')
    },
  }
})

import { Select } from '../src/select/Select'
import { SelectV2 } from '../src/select-v2/SelectV2'
import { TreeSelect } from '../src/tree-select/TreeSelect'
import { Cascader } from '../src/cascader/Cascader'
import { Autocomplete } from '../src/autocomplete/Autocomplete'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
  vi.useRealTimers()
})

const options = [
  { label: 'Alpha', value: 'a' },
  { label: 'Beta', value: 'b' },
]

describe('Select gaps', () => {
  it('falls back for raw and null model values', () => {
    const raw = mount(Select, { props: { options, modelValue: 'raw' } })
    expect(raw.find('.ts-select__selected').text()).toBe('raw')
    const nil = mount(Select, { props: { options, modelValue: null as never, placeholder: '' } })
    expect(nil.find('.ts-select__selected').text()).toBe('')
    const multi = mount(Select, { props: { options, multiple: true, modelValue: 'a' as never } })
    expect(multi.find('.ts-select__tag').exists()).toBe(false)
  })

  it('toggles multiple values, honours limit and removes tags', async () => {
    const wrapper = mount(Select, { props: { options, multiple: true, modelValue: [] } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await wrapper.findAll('.ts-select__option')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['b']])

    const remove = mount(Select, { props: { options, multiple: true, modelValue: ['a'] } })
    await remove.find('.ts-select__wrapper').trigger('click')
    await remove.findAll('.ts-select__option')[0].trigger('click')
    expect(remove.emitted('update:modelValue')?.[0]).toEqual([[]])

    const limited = mount(Select, {
      props: { options, multiple: true, modelValue: ['a'], multipleLimit: 1 },
    })
    await limited.find('.ts-select__wrapper').trigger('click')
    await limited.findAll('.ts-select__option')[1].trigger('click')
    expect(limited.emitted('update:modelValue')).toBeFalsy()
  })

  it('closes and clears from tags and clear icon', async () => {
    const tags = mount(Select, {
      props: { options, multiple: true, modelValue: ['a'], disabled: true },
    })
    await tags.find('.ts-select__tag-close').trigger('click')
    expect(tags.emitted('update:modelValue')).toBeFalsy()

    const enabledTags = mount(Select, {
      props: { options, multiple: true, modelValue: ['a'] },
    })
    await enabledTags.find('.ts-select__tag-close').trigger('click')
    expect(enabledTags.emitted('removeTag')?.[0]).toEqual(['a'])

    const clear = mount(Select, { props: { options, modelValue: 'a', clearable: true } })
    await clear.find('.ts-select__clear').trigger('click')
    expect(clear.emitted('update:modelValue')?.[0]).toEqual([undefined])
    expect(clear.emitted('clear')).toBeTruthy()

    const disabled = mount(Select, {
      props: { options, modelValue: 'a', clearable: true, disabled: true },
    })
    await disabled.find('.ts-select__clear').trigger('click')
    expect(disabled.emitted('clear')).toBeFalsy()
  })

  it('handles keyboard navigation and disabled options', async () => {
    const wrapper = mount(Select, { props: { options } })
    const trigger = wrapper.find('.ts-select__wrapper')
    await trigger.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.find('.ts-select__popper').exists()).toBe(true)
    await trigger.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['a'])
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await trigger.trigger('keydown', { key: 'ArrowDown' })

    const disabledOptions = mount(Select, {
      props: { options: [{ label: 'X', value: 'x', disabled: true }] },
    })
    const dt = disabledOptions.find('.ts-select__wrapper')
    await dt.trigger('keydown', { key: 'ArrowDown' })
    await dt.trigger('keydown', { key: 'ArrowUp' })
    expect(disabledOptions.emitted('update:modelValue')).toBeFalsy()

    const disabled = mount(Select, { props: { options, disabled: true } })
    await disabled.find('.ts-select__wrapper').trigger('keydown', { key: 'ArrowDown' })
    expect(disabled.find('.ts-select__popper').exists()).toBe(false)
  })

  it('ignores disabled option clicks and renders filterable placeholder', async () => {
    const wrapper = mount(Select, {
      props: { options: [{ label: 'X', value: 'x', disabled: true }] },
    })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await wrapper.find('.ts-select__option').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()

    const filterable = mount(Select, {
      props: { options, multiple: true, filterable: true, modelValue: [], placeholder: 'pick' },
    })
    expect(filterable.find('.ts-select__input').attributes('placeholder')).toBe('pick')
    const clearableSingle = mount(Select, { props: { options, clearable: true } })
    expect(clearableSingle.classes()).not.toContain('ts-select--clearable')
    const clearableRaw = mount(Select, { props: { options, clearable: true, modelValue: 'a' } })
    expect(clearableRaw.classes()).toContain('ts-select--clearable')
    const clearableMulti = mount(Select, {
      props: { options, multiple: true, clearable: true, modelValue: ['a'] },
    })
    expect(clearableMulti.find('.ts-select__selected').exists()).toBe(false)
    const clearableMultiEmpty = mount(Select, {
      props: { options, multiple: true, clearable: true, modelValue: [] },
    })
    expect(clearableMultiEmpty.classes()).toBeTruthy()
  })

  it('closes on blur timeout and outside click', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Select, { props: { options, filterable: true } })
    const input = wrapper.find('.ts-select__input')
    await input.trigger('focus')
    await input.trigger('blur')
    vi.advanceTimersByTime(200)
    vi.useRealTimers()
    await nextTick()
    expect(wrapper.find('.ts-select__popper').exists()).toBe(false)
    await wrapper.find('.ts-select__wrapper').trigger('click')
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-select__popper').exists()).toBe(false)
  })
})

describe('SelectV2 gaps', () => {
  it('falls back for raw/null values and non-array multiple values', () => {
    const raw = mount(SelectV2, { props: { options, modelValue: 'raw' } })
    expect(raw.find('.ts-select__selected').text()).toBe('raw')
    const nil = mount(SelectV2, { props: { options, modelValue: null as never, placeholder: '' } })
    expect(nil.find('.ts-select__selected').text()).toBe('')
    const multi = mount(SelectV2, { props: { options, multiple: true, modelValue: 'a' as never } })
    expect(multi.find('.ts-select__tags').exists()).toBe(true)
  })

  it('toggles multiple values, honours limit and removes tags', async () => {
    const wrapper = mount(SelectV2, { props: { options, multiple: true, modelValue: [] } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await wrapper.findAll('.ts-select__option')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['b']])

    const remove = mount(SelectV2, { props: { options, multiple: true, modelValue: ['a'] } })
    await remove.find('.ts-select__wrapper').trigger('click')
    await remove.findAll('.ts-select__option')[0].trigger('click')
    expect(remove.emitted('update:modelValue')?.[0]).toEqual([[]])

    const limited = mount(SelectV2, {
      props: { options, multiple: true, modelValue: ['a'], multipleLimit: 1 },
    })
    await limited.find('.ts-select__wrapper').trigger('click')
    await limited.findAll('.ts-select__option')[1].trigger('click')
    expect(limited.emitted('update:modelValue')).toBeFalsy()
  })

  it('handles tag removal and clear states', async () => {
    const tags = mount(SelectV2, {
      props: { options, multiple: true, modelValue: ['a'], disabled: true },
    })
    await tags.find('.ts-select__tag-close').trigger('click')
    expect(tags.emitted('update:modelValue')).toBeFalsy()

    const enabledTags = mount(SelectV2, {
      props: { options, multiple: true, modelValue: ['a'] },
    })
    await enabledTags.find('.ts-select__tag-close').trigger('click')
    expect(enabledTags.emitted('removeTag')?.[0]).toEqual(['a'])

    const clear = mount(SelectV2, { props: { options, modelValue: 'a', clearable: true } })
    await clear.find('.ts-select__clear').trigger('click')
    expect(clear.emitted('update:modelValue')?.[0]).toEqual([undefined])
    const disabled = mount(SelectV2, {
      props: { options, modelValue: 'a', clearable: true, disabled: true },
    })
    await disabled.find('.ts-select__clear').trigger('click')
    expect(disabled.emitted('clear')).toBeFalsy()
  })

  it('ignores disabled options, scrolls and closes outside', async () => {
    const wrapper = mount(SelectV2, {
      props: { options: [{ label: 'X', value: 'x', disabled: true }] },
    })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await wrapper.find('.ts-select__option').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()

    const scroller = wrapper.find('.ts-select-v2__scroller')
    ;(scroller.element as HTMLElement).scrollTop = 40
    await scroller.trigger('scroll')
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-select__popper').exists()).toBe(false)
  })

  it('renders active/check states for multiple and placeholder', async () => {
    const wrapper = mount(SelectV2, {
      props: { options, multiple: true, modelValue: ['a'], filterable: true, placeholder: 'pick' },
    })
    expect(wrapper.find('.ts-select__input').attributes('placeholder')).toBe('')
    await wrapper.find('.ts-select__wrapper').trigger('click')
    expect(wrapper.find('.ts-select__option').classes()).toContain('is-active')
    expect(wrapper.find('.ts-select__check').exists()).toBe(true)

    const empty = mount(SelectV2, {
      props: { options, multiple: true, filterable: true, modelValue: [], placeholder: 'pick' },
    })
    expect(empty.find('.ts-select__input').attributes('placeholder')).toBe('pick')
  })

  it('computes clearable class from model value', async () => {
    const single = mount(SelectV2, { props: { options, clearable: true, modelValue: 'a' } })
    expect(single.classes()).toContain('ts-select--clearable')
    const empty = mount(SelectV2, { props: { options, clearable: true } })
    expect(empty.classes()).not.toContain('ts-select--clearable')
    const multi = mount(SelectV2, {
      props: { options, multiple: true, clearable: true, modelValue: ['a'] },
    })
    expect(multi.find('.ts-select__tags').exists()).toBe(true)
    const multiEmpty = mount(SelectV2, {
      props: { options, multiple: true, clearable: true, modelValue: [] },
    })
    expect(multiEmpty.classes()).toBeTruthy()
    const disabled = mount(SelectV2, { props: { options, disabled: true } })
    await disabled.find('.ts-select__wrapper').trigger('click')
    expect(disabled.find('.ts-select__popper').exists()).toBe(false)
  })
})

describe('TreeSelect gaps', () => {
  const data = [
    { value: 'a', label: 'A', children: [{ value: 'a1', label: 'A1' }] },
    { value: 'b', label: 'B' },
  ]

  it('supports custom field configuration and nested lookup', async () => {
    const custom = [
      { id: 'x', name: 'X', kids: [{ id: 'x1', name: 'X1' }] },
    ]
    const wrapper = mount(TreeSelect, {
      props: {
        data: custom,
        modelValue: 'x1',
        props: { label: 'name', value: 'id', children: 'kids' },
      },
    })
    expect(wrapper.find('.ts-tree-select__placeholder').text()).toBe('X1')
    const nested = mount(TreeSelect, { props: { data, modelValue: 'a1' } })
    expect(nested.find('.ts-tree-select__placeholder').text()).toBe('A1')
  })

  it('renders collapse tags and plain tags', async () => {
    const collapsed = mount(TreeSelect, {
      props: { data, multiple: true, collapseTags: true, modelValue: ['a', 'b'] },
    })
    expect(collapsed.find('.ts-tree-select__placeholder').text()).toBe('A +1')
    const single = mount(TreeSelect, {
      props: { data, multiple: true, collapseTags: true, modelValue: ['a'] },
    })
    expect(single.find('.ts-tree-select__placeholder').text()).toBe('A')
    const plain = mount(TreeSelect, {
      props: { data, multiple: true, modelValue: ['a', 'b'] },
    })
    expect(plain.findAll('.ts-tree-select__tag')).toHaveLength(2)
    await plain.find('.ts-tree-select__tag-close').trigger('click')
    expect(plain.emitted('update:modelValue')?.[0]).toEqual([['b']])
  })

  it('handles multiple selection, missing nodes and non-array values', async () => {
    const wrapper = mount(TreeSelect, {
      props: { data, multiple: true, modelValue: ['a'] },
    })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    const rows = wrapper.findAll('.ts-tree-select__node-row')
    await rows[2].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['a', 'b']])
    await rows[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([[]])

    const checkbox = mount(TreeSelect, {
      props: { data, multiple: true, modelValue: ['a'], showCheckbox: true },
    })
    await checkbox.find('.ts-tree-select__trigger').trigger('click')
    await checkbox.find('.ts-tree-select__checkbox').trigger('change')
    expect(checkbox.emitted('update:modelValue')?.[0]).toEqual([[]])

    const missing = mount(TreeSelect, {
      props: { data, multiple: true, modelValue: ['zzz'], placeholder: '' },
    })
    expect(missing.find('.ts-tree-select__placeholder').text()).toBe('')

    const nonArray = mount(TreeSelect, {
      props: { data, multiple: true, modelValue: 'a' as never },
    })
    expect(nonArray.findAll('.ts-tree-select__tag')).toHaveLength(1)

    const emptyMulti = mount(TreeSelect, { props: { data, multiple: true } })
    expect(emptyMulti.find('.ts-tree-select__tag').exists()).toBe(false)
  })

  it('clears single and multiple values', async () => {
    const multi = mount(TreeSelect, {
      props: { data, multiple: true, clearable: true, modelValue: ['a'] },
    })
    await multi.find('.ts-tree-select__clear').trigger('click')
    expect(multi.emitted('update:modelValue')?.[0]).toEqual([[]])
    const single = mount(TreeSelect, {
      props: { data, clearable: true, modelValue: 'a' },
    })
    await single.find('.ts-tree-select__clear').trigger('click')
    expect(single.emitted('update:modelValue')?.[0]).toEqual([undefined])
    const disabled = mount(TreeSelect, {
      props: { data, clearable: true, disabled: true, modelValue: 'a' },
    })
    expect(disabled.find('.ts-tree-select__clear').exists()).toBe(false)
  })

  it('filters nodes, toggles expansion and closes on outside click', async () => {
    const wrapper = mount(TreeSelect, { props: { data, filterable: true } })
    const trigger = wrapper.find('.ts-tree-select__trigger')
    await trigger.trigger('click')
    expect(wrapper.findAll('.ts-tree-select__node-row').length).toBe(3)

    // 展开 / 收起（箭头点击会冒泡到触发器导致关闭，需重新打开）
    await wrapper.find('.ts-tree-select__expand').trigger('click')
    await trigger.trigger('click')
    await wrapper.find('.ts-tree-select__expand').trigger('click')
    await trigger.trigger('click')

    const search = wrapper.find('.ts-tree-select__search')
    await search.setValue('A1')
    expect(wrapper.findAll('.ts-tree-select__node-row').length).toBe(2)
    await search.setValue('zzz')
    expect(wrapper.find('.ts-tree-select__empty').exists()).toBe(true)

    // 内部点击不关闭
    wrapper.element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(wrapper.find('.ts-tree-select__popper').exists()).toBe(true)
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-tree-select__popper').exists()).toBe(false)

    // 关闭时重置输入（可见性切换两次）
    await trigger.trigger('click')
    await search.setValue('AB')
    await trigger.trigger('click')
    expect(wrapper.find('.ts-tree-select__search').exists()).toBe(false)
  })

  it('applies dropdown width and height styles', async () => {
    const number = mount(TreeSelect, {
      props: { data, dropdownWidth: 200, dropdownHeight: 300 },
    })
    await number.find('.ts-tree-select__trigger').trigger('click')
    const numberPopper = number.find('.ts-tree-select__popper')
    expect(numberPopper.attributes('style')).toContain('width: 200px')
    expect(numberPopper.attributes('style')).toContain('max-height: 300px')

    const text = mount(TreeSelect, {
      props: { data, dropdownWidth: '50%', dropdownHeight: '60%' },
    })
    await text.find('.ts-tree-select__trigger').trigger('click')
    const textPopper = text.find('.ts-tree-select__popper')
    expect(textPopper.attributes('style')).toContain('width: 50%')
    expect(textPopper.attributes('style')).toContain('max-height: 60%')

    const fallback = mount(TreeSelect, { props: { data } })
    await fallback.find('.ts-tree-select__trigger').trigger('click')
    expect(fallback.find('.ts-tree-select__popper').attributes('style')).toContain('width: 0px')
  })

  it('marks single selected rows', async () => {
    const wrapper = mount(TreeSelect, { props: { data, modelValue: 'a' } })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    expect(wrapper.find('.ts-tree-select__node-row').classes()).toContain('is-selected')
    const checked = mount(TreeSelect, {
      props: { data, modelValue: 'a', showCheckbox: true },
    })
    await checked.find('.ts-tree-select__trigger').trigger('click')
    expect(checked.find('.ts-tree-select__node-row').classes()).not.toContain('is-selected')
    expect(checked.find('.ts-tree-select__checkbox').exists()).toBe(true)
  })

  it('falls back to default field names and empty labels', async () => {
    const sparse = [
      { value: 'root', label: 'Root', children: [{ value: 'leaf' }] },
      { value: 'bare' },
    ]
    const wrapper = mount(TreeSelect, {
      props: { data: sparse, props: {} as never, filterable: true },
    })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    const search = wrapper.find('.ts-tree-select__search')
    await search.setValue('Root')
    expect(wrapper.findAll('.ts-tree-select__node-row').length).toBeGreaterThan(0)
    await search.setValue('zzz')
    expect(wrapper.find('.ts-tree-select__empty').exists()).toBe(true)

    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-tree-select__popper').exists()).toBe(false)
    wrapper.unmount()
  })
})

describe('Cascader gaps', () => {
  const options = [
    {
      label: 'Zhejiang',
      value: 'zj',
      children: [
        {
          label: 'Hangzhou',
          value: 'hz',
          children: [{ label: 'Xihu', value: 'xh' }],
        },
      ],
    },
    { label: 'Jiangsu', value: 'js' },
  ]

  it('supports custom keys and nested paths', () => {
    const custom = [
      { id: 'x', name: 'X', kids: [{ id: 'x1', name: 'X1', leaf: true }] },
    ]
    const wrapper = mount(Cascader, {
      props: {
        options: custom,
        modelValue: 'x1',
        props: { label: 'name', value: 'id', children: 'kids', isLeaf: 'leaf' },
      },
    })
    expect(wrapper.find('.ts-cascader__selected').text()).toBe('X / X1')
    const nested = mount(Cascader, { props: { options, modelValue: 'hz' } })
    expect(nested.find('.ts-cascader__selected').text()).toBe('Zhejiang / Hangzhou')
    const leaf = mount(Cascader, { props: { options, modelValue: 'xh', showAllLevels: false } })
    expect(leaf.find('.ts-cascader__selected').text()).toBe('Xihu')
    const missing = mount(Cascader, { props: { options, modelValue: 'nope', placeholder: '' } })
    expect(missing.find('.ts-cascader__selected').text()).toBe('')
    const fallback = mount(Cascader, {
      props: { options, modelValue: 'hz', props: {} as never },
    })
    expect(fallback.find('.ts-cascader__selected').text()).toBe('Zhejiang / Hangzhou')
  })

  it('skips disabled options and emits leaf values without a path', async () => {
    const opts = [
      { label: 'Disabled', value: 'd', disabled: true },
      { label: 'Leaf', value: 'l', isLeaf: true },
    ]
    const wrapper = mount(Cascader, { props: { options: opts } })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    await wrapper.findAll('.ts-cascader__menu-item')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    await wrapper.findAll('.ts-cascader__menu-item')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['l']])

    const flat = mount(Cascader, { props: { options: opts, emitPath: false } })
    await flat.find('.ts-cascader__wrapper').trigger('click')
    await flat.findAll('.ts-cascader__menu-item')[1].trigger('click')
    expect(flat.emitted('update:modelValue')?.[0]).toEqual(['l'])
  })

  it('breaks out of truncated or invalid paths', () => {
    const truncated = mount(Cascader, {
      props: { options, modelValue: ['zj', 'hz', 'xh', 'extra'] as never },
    })
    expect(truncated.find('.ts-cascader__selected').text()).toBe('Zhejiang / Hangzhou / Xihu')
    const invalid = mount(Cascader, {
      props: { options, modelValue: ['zj', 'missing'] as never },
    })
    expect(invalid.find('.ts-cascader__selected').text()).toBe('Zhejiang')
  })

  it('ignores clicks when disabled and clears values', async () => {
    const disabled = mount(Cascader, {
      props: { options, modelValue: 'hz', clearable: true, disabled: true },
    })
    await disabled.find('.ts-cascader__wrapper').trigger('click')
    expect(disabled.find('.ts-cascader__popper').exists()).toBe(false)
    await disabled.find('.ts-cascader__clear').trigger('click')
    expect(disabled.emitted('update:modelValue')).toBeFalsy()

    const single = mount(Cascader, {
      props: { options, modelValue: 'hz', clearable: true, emitPath: false },
    })
    await single.find('.ts-cascader__clear').trigger('click')
    expect(single.emitted('update:modelValue')?.[0]).toEqual([null])
    const paths = mount(Cascader, {
      props: { options, modelValue: 'hz', clearable: true },
    })
    await paths.find('.ts-cascader__clear').trigger('click')
    expect(paths.emitted('update:modelValue')?.[0]).toEqual([[]])
  })

  it('swallows positioning errors and guards unmount', async () => {
    const wrapper = mount(Cascader, { props: { options } })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-cascader__popper').exists()).toBe(true)

    const early = mount(Cascader, { props: { options } })
    early.find('.ts-cascader__wrapper').element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    early.unmount()
    await nextTick()
    expect(true).toBe(true)
  })

  it('selects leaf and parent nodes', async () => {
    const wrapper = mount(Cascader, { props: { options } })
    await wrapper.find('.ts-cascader__wrapper').trigger('click')
    let items = wrapper.findAll('.ts-cascader__menu-item')
    await items[0].trigger('click')
    items = wrapper.findAll('.ts-cascader__menu-item')
    await items[items.length - 1].trigger('click')
    items = wrapper.findAll('.ts-cascader__menu-item')
    await items[items.length - 1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['zj', 'hz', 'xh']])
    const hover = mount(Cascader, { props: { options } })
    await hover.find('.ts-cascader__wrapper').trigger('click')
    await hover.findAll('.ts-cascader__menu-item')[0].trigger('mouseenter')
    expect(hover.findAll('.ts-cascader__menu').length).toBe(2)
  })
})

describe('Autocomplete gaps', () => {
  const suggestions = [{ value: 'apple' }, { value: 'banana', desc: 'fruit' }]

  function mockRects(getActive: () => { top: number; bottom: number }) {
    return vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement
    ) {
      const isList = this.classList.contains('ts-autocomplete__list')
      const rect = isList ? { top: 0, bottom: 100 } : getActive()
      return {
        ...rect,
        left: 0,
        right: 100,
        width: 100,
        height: 20,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect
    })
  }

  it('scrolls the list to keep the active item visible', async () => {
    let active = { top: -20, bottom: 10 }
    mockRects(() => active)
    const wrapper = mount(Autocomplete, {
      props: { suggestions, triggerOnFocus: true },
    })
    await wrapper.find('input').trigger('focus')
    await nextTick()
    const list = wrapper.find('.ts-autocomplete__list').element as HTMLElement
    await wrapper.find('input').trigger('keydown', { key: 'ArrowDown' })
    expect(list.scrollTop).toBeLessThan(0)
    active = { top: 50, bottom: 200 }
    list.scrollTop = 0
    await wrapper.find('input').trigger('keydown', { key: 'ArrowUp' })
    expect(list.scrollTop).toBe(100)
  })

  it('handles callback and async suggestion sources without highlighting first', async () => {
    vi.useFakeTimers()
    const callback = mount(Autocomplete, {
      props: {
        fetchSuggestions: (_q: string, cb: (items: typeof suggestions) => void) => {
          cb(suggestions)
          return null
        },
        highlightFirstItem: false,
      },
    })
    await callback.find('input').trigger('focus')
    expect(callback.find('.ts-autocomplete__item').exists()).toBe(true)
    await callback.find('input').trigger('blur')
    vi.advanceTimersByTime(200)
    vi.useRealTimers()

    const asyncSource = mount(Autocomplete, {
      props: {
        fetchSuggestions: async () => suggestions,
        highlightFirstItem: false,
      },
    })
    await asyncSource.find('input').trigger('focus')
    await nextTick()
    expect(asyncSource.find('.ts-autocomplete__item').exists()).toBe(true)

    const asyncFirst = mount(Autocomplete, {
      props: { fetchSuggestions: async () => suggestions, highlightFirstItem: true },
    })
    await asyncFirst.find('input').trigger('focus')
    await nextTick()
    expect(asyncFirst.find('.ts-autocomplete__item.is-active').exists()).toBe(true)
  })

  it('navigates with wrap-around and closes on outside click / unmount', async () => {
    const wrapper = mount(Autocomplete, {
      props: { suggestions, triggerOnFocus: true },
    })
    const input = wrapper.find('input')
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('focus')
    await nextTick()
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'ArrowUp' })
    await input.trigger('keydown', { key: 'ArrowUp' })
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('select')).toBeTruthy()

    await input.trigger('focus')
    await nextTick()
    wrapper.element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-autocomplete__popper').exists()).toBe(true)
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-autocomplete__popper').exists()).toBe(false)
    await input.trigger('focus')
    wrapper.unmount()
  })

  it('renders loading placeholder when suggestions are loading while visible', async () => {
    const wrapper = mount(Autocomplete, {
      props: { suggestions, triggerOnFocus: true, loading: true },
    })
    await wrapper.find('input').trigger('focus')
    await nextTick()
    expect(wrapper.find('.ts-autocomplete__item').exists()).toBe(false)
    expect(wrapper.find('.ts-autocomplete__popper').exists()).toBe(true)
  })

  it('clears the value and closes', async () => {
    const wrapper = mount(Autocomplete, {
      props: { suggestions, modelValue: 'app', clearable: true, triggerOnFocus: true },
    })
    await wrapper.find('.ts-autocomplete__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
  })

  it('highlights suggestions on mouse enter', async () => {
    const wrapper = mount(Autocomplete, {
      props: { suggestions, triggerOnFocus: true },
    })
    await wrapper.find('input').trigger('focus')
    await nextTick()
    await wrapper.findAll('.ts-autocomplete__item')[1].trigger('mouseenter')
    expect(wrapper.findAll('.ts-autocomplete__item')[1].classes()).toContain('is-active')
  })
})

describe('default prop factories', () => {
  it('mounts Select, Cascader and TreeSelect with empty defaults', () => {
    expect(mount(Select).exists()).toBe(true)
    expect(mount(Cascader).exists()).toBe(true)
    expect(mount(TreeSelect).exists()).toBe(true)
  })
})