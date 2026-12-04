import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import { Dialog } from '../src/dialog/Dialog'
import { Drawer } from '../src/drawer/Drawer'
import { Tooltip } from '../src/tooltip/Tooltip'
import { Pagination } from '../src/pagination/Pagination'
import { Select } from '../src/select/Select'
import { TreeSelect } from '../src/tree-select/TreeSelect'
import { Autocomplete } from '../src/autocomplete/Autocomplete'
import { DatePickerPanel } from '../src/date-picker-panel/DatePickerPanel'
import { TimeSelect } from '../src/time-select/TimeSelect'
import { Table } from '../src/table/Table'
import { Slider } from '../src/slider/Slider'
import { Divider } from '../src/divider/Divider'
import { InfiniteScroll } from '../src/infinite-scroll/InfiniteScroll'

const options = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
]

afterEach(() => {
  document.body.innerHTML = ''
})

describe('Dialog 新增属性', () => {
  it('appendToBody 将对话框渲染到 body', async () => {
    const wrapper = mount(Dialog, { props: { modelValue: false, appendToBody: true } })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(document.body.querySelector('.ts-dialog-root')).not.toBeNull()
    wrapper.unmount()
  })

  it('appendTo 优先使用自定义容器', async () => {
    const target = document.createElement('div')
    target.id = 'dialog-target'
    document.body.appendChild(target)
    const wrapper = mount(Dialog, { props: { modelValue: false, appendTo: '#dialog-target' } })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(target.querySelector('.ts-dialog-root')).not.toBeNull()
    wrapper.unmount()
  })

  it('closeIcon 支持字符串与组件', async () => {
    const textIcon = mount(Dialog, { props: { modelValue: true, closeIcon: 'Plus' } })
    await nextTick()
    expect(textIcon.find('.ts-dialog__close .ts-icon-Plus').exists()).toBe(true)
    textIcon.unmount()

    const CustomIcon = defineComponent({ render: () => h('span', { class: 'custom-close' }) })
    const compIcon = mount(Dialog, { props: { modelValue: true, closeIcon: CustomIcon } })
    await nextTick()
    expect(compIcon.find('.custom-close').exists()).toBe(true)
    compIcon.unmount()
  })

  it('draggable 拖动标题移动对话框', async () => {
    const wrapper = mount(Dialog, { props: { modelValue: true, draggable: true } })
    await nextTick()
    const header = wrapper.find('.ts-dialog__header')
    expect(header.attributes('style')).toContain('cursor: move')
    await header.trigger('mousedown', { clientX: 0, clientY: 0 })
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 20, clientY: 10 }))
    await nextTick()
    expect(wrapper.find('.ts-dialog').attributes('style')).toContain('translate(20px, 10px)')
    document.dispatchEvent(new MouseEvent('mouseup'))
    wrapper.unmount()
  })
})

describe('Drawer appendToBody', () => {
  it('渲染到 body', async () => {
    const wrapper = mount(Drawer, { props: { modelValue: false, appendToBody: true } })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(document.body.querySelector('.ts-drawer-root')).not.toBeNull()
    wrapper.unmount()
  })
})

describe('Tooltip stopPopperMouseEvent', () => {
  const build = (stop: boolean, onClick: () => void) =>
    mount({
      render: () => h('div', { onClick }, [
        h(Tooltip, { content: 'tip', visible: true, stopPopperMouseEvent: stop }, {
          default: () => h('button', 'trigger'),
        }),
      ]),
    })

  it('true 时阻止浮层点击冒泡', async () => {
    const onClick = vi.fn()
    const wrapper = build(true, onClick)
    await wrapper.find('.ts-tooltip__content').trigger('click')
    expect(onClick).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('false 时允许冒泡', async () => {
    const onClick = vi.fn()
    const wrapper = build(false, onClick)
    await wrapper.find('.ts-tooltip__content').trigger('click')
    expect(onClick).toHaveBeenCalled()
    wrapper.unmount()
  })
})

describe('Pagination zIndex', () => {
  it('应用 z-index 样式', () => {
    const wrapper = mount(Pagination, { props: { total: 10, zIndex: 3000 } })
    expect(wrapper.attributes('style')).toContain('z-index: 3000')
  })
})

describe('Select 新增属性', () => {
  const openSelect = async (props: Record<string, unknown>) => {
    const wrapper = mount(Select, { props: { options, ...props } })
    await wrapper.find('.ts-select__wrapper').trigger('click')
    await nextTick()
    return wrapper
  }

  it('noMatchText 在过滤无结果时展示', async () => {
    const wrapper = await openSelect({ filterable: true })
    await wrapper.find('.ts-select__input').setValue('zzz')
    expect(wrapper.find('.ts-select__empty').text()).toBe('无匹配数据')
  })

  it('empty 自定义空状态优先展示', async () => {
    const wrapper = await openSelect({ options: [], empty: 'Nothing here' })
    expect(wrapper.find('.ts-select__empty--custom').text()).toBe('Nothing here')
  })

  it('popperWidth 设置下拉宽度', async () => {
    const wrapper = await openSelect({ popperWidth: 300 })
    expect(wrapper.find('.ts-select__popper').attributes('style')).toContain('width: 300px')
  })

  it('defaultFirstOption 回车选中首项', async () => {
    const wrapper = await openSelect({ filterable: true, defaultFirstOption: true })
    await wrapper.find('.ts-select__input').setValue('ban')
    await wrapper.find('.ts-select__input').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['banana'])
  })

  it('allowCreate 回车创建新选项', async () => {
    const wrapper = await openSelect({ filterable: true, multiple: true, allowCreate: true, modelValue: [] })
    await wrapper.find('.ts-select__input').setValue('pear')
    await wrapper.find('.ts-select__input').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([['pear']])
  })

  it('collapseTagsTooltip 折叠标签可悬浮查看全部', async () => {
    const wrapper = mount(Select, {
      props: {
        options: [...options, { label: 'Cherry', value: 'cherry' }],
        multiple: true,
        collapseTags: true,
        maxCollapseTags: 1,
        modelValue: ['apple', 'banana', 'cherry'],
      },
    })
    await wrapper.find('.ts-select__collapse-tag').trigger('mouseenter')
    expect(wrapper.find('.ts-select__tags-tooltip').exists()).toBe(true)
    expect(wrapper.findAll('.ts-select__tags-tooltip-item')).toHaveLength(3)
  })
})

describe('TreeSelect 新增属性', () => {
  const treeData = [
    { label: 'A', value: 'a', children: [{ label: 'A1', value: 'a1' }] },
    { label: 'B', value: 'b' },
  ]

  it('默认父子级联勾选', async () => {
    const wrapper = mount(TreeSelect, {
      props: { data: treeData, multiple: true, showCheckbox: true, modelValue: [] },
    })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    await wrapper.findAll('.ts-tree-select__checkbox')[0].trigger('change')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([['a', 'a1']])
  })

  it('checkStrictly 为 true 时父子不联动', async () => {
    const wrapper = mount(TreeSelect, {
      props: { data: treeData, multiple: true, showCheckbox: true, checkStrictly: true, modelValue: [] },
    })
    await wrapper.find('.ts-tree-select__trigger').trigger('click')
    await wrapper.findAll('.ts-tree-select__checkbox')[0].trigger('change')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([['a']])
  })

  it('collapseTagsTooltip 悬浮展开全部已选', async () => {
    const wrapper = mount(TreeSelect, {
      props: {
        data: treeData,
        multiple: true,
        collapseTags: true,
        collapseTagsTooltip: true,
        modelValue: ['a', 'b'],
      },
    })
    await wrapper.find('.ts-tree-select__collapse-tag').trigger('mouseenter')
    expect(wrapper.find('.ts-tree-select__tags-tooltip').exists()).toBe(true)
    expect(wrapper.findAll('.ts-tree-select__tags-tooltip-item')).toHaveLength(2)
  })
})

describe('Autocomplete selectWhenUnmatched', () => {
  it('无匹配项时回车选中输入值', async () => {
    const wrapper = mount(Autocomplete, {
      props: {
        modelValue: '',
        selectWhenUnmatched: true,
        fetchSuggestions: () => [],
      },
    })
    const input = wrapper.find('.ts-autocomplete__input')
    await input.setValue('custom')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('select')![0]).toEqual(['custom'])
  })
})

describe('DatePickerPanel hoverDate', () => {
  it('范围模式标记 hover 日期与预览区间', () => {
    const wrapper = mount(DatePickerPanel, {
      props: {
        range: true,
        modelValue: null,
        rangeValue: [new Date(2026, 0, 10), null],
        hoverDate: new Date(2026, 0, 12),
        viewDate: new Date(2026, 0, 1),
      },
    })
    expect(wrapper.findAll('.ts-dp-panel__cell--hover').length).toBe(1)
    expect(wrapper.findAll('.is-in-range').length).toBeGreaterThan(0)
  })
})

describe('TimeSelect editable', () => {
  it('editable 为 false 时输入框只读', () => {
    const wrapper = mount(TimeSelect, { props: { modelValue: '10:00', editable: false } })
    expect(wrapper.find('.ts-time-select__input').attributes('readonly')).toBeDefined()
  })

  it('editable 为 true 时可输入并回填合法时间', async () => {
    const wrapper = mount(TimeSelect, { props: { modelValue: '10:00' } })
    const input = wrapper.find('.ts-time-select__input')
    await input.setValue('12:30')
    await input.trigger('blur')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['12:30'])
  })

  it('非法输入恢复原值', async () => {
    const wrapper = mount(TimeSelect, { props: { modelValue: '10:00' } })
    const input = wrapper.find('.ts-time-select__input')
    await input.setValue('99:99')
    await input.trigger('blur')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    expect((input.element as HTMLInputElement).value).toBe('10:00')
  })
})

describe('Table 新增属性', () => {
  const columns = [{ prop: 'name', label: 'Name', sortable: true as const }]
  const data = [{ name: 'b' }, { name: 'a' }]

  it('defaultSort 初始化排序', () => {
    const wrapper = mount(Table, {
      props: { columns, data, defaultSort: { prop: 'name', order: 'ascending' } },
    })
    const rows = wrapper.findAll('.ts-table__row')
    expect(rows[0].text()).toContain('a')
  })

  it('maxHeight 限制容器高度', () => {
    const wrapper = mount(Table, { props: { columns, data, maxHeight: 200 } })
    expect(wrapper.attributes('style')).toContain('max-height: 200px')
  })

  it('nativeScrollbar 为 false 时使用自定义滚动条', () => {
    const wrapper = mount(Table, { props: { columns, data, nativeScrollbar: false } })
    expect(wrapper.classes()).toContain('ts-table--custom-scrollbar')
  })
})

describe('Slider showInput', () => {
  it('渲染数字输入框并约束到 max', async () => {
    const wrapper = mount(Slider, { props: { modelValue: 30, showInput: true } })
    const input = wrapper.find('.ts-slider__input')
    expect((input.element as HTMLInputElement).value).toBe('30')
    await input.setValue('150')
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([100])
  })

  it('范围模式渲染两个输入框', () => {
    const wrapper = mount(Slider, { props: { range: true, modelValue: [20, 80], showInput: true } })
    expect(wrapper.findAll('.ts-slider__input')).toHaveLength(2)
  })
})

describe('Divider borderStyle', () => {
  it('横向分割线应用虚线边框', () => {
    const wrapper = mount(Divider, { props: { borderStyle: 'dashed' } })
    expect(wrapper.attributes('style')).toContain('border-top-style: dashed')
  })

  it('纵向分割线应用左边框', () => {
    const wrapper = mount(Divider, { props: { direction: 'vertical', borderStyle: 'dotted' } })
    expect(wrapper.attributes('style')).toContain('border-left-style: dotted')
  })
})

describe('InfiniteScroll useCapture', () => {
  it('按 useCapture 绑定滚动监听', () => {
    const spy = vi.spyOn(HTMLElement.prototype, 'addEventListener')
    mount(InfiniteScroll, {
      props: { loadMore: vi.fn(), useCapture: true },
      slots: { default: () => h('div', 'content') },
    })
    expect(spy.mock.calls.some((call) => call[0] === 'scroll' && call[2] === true)).toBe(true)
    spy.mockRestore()
  })
})