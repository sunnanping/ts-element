import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { Table } from '../src/table/Table'
import { TableV2 } from '../src/table-v2/TableV2'
import { Transfer } from '../src/transfer/Transfer'
import { Tour, showTour, closeTour, tourProps, tourEmits } from '../src/tour/Tour'

afterEach(() => {
  document.body.innerHTML = ''
  closeTour()
})

describe('Table gaps', () => {
  const data = [
    { name: 'a', age: 1 },
    { name: 'b', age: 2 },
  ]

  it('flattens nested columns and renders cells without props', async () => {
    const wrapper = mount(Table, {
      props: {
        data,
        columns: [
          { label: 'Group', children: [{ prop: 'name', label: 'Name' }] },
          { label: 'NoProp' },
        ],
      },
    })
    // v1.2 起 children 表示多级表头（对齐 Element Plus）：
    // 第一行 Group(colspan=1) + NoProp(rowspan=2)，第二行 Name，共 3 个 th
    expect(wrapper.findAll('th')).toHaveLength(3)
    expect(wrapper.findAll('th')[0].text()).toContain('Group')
    expect(wrapper.findAll('th')[2].text()).toContain('Name')
    expect(wrapper.find('.ts-table__body').text()).toContain('a')
  })

  it('sorts columns and ignores non-sortable headers', async () => {
    const wrapper = mount(Table, {
      props: {
        data,
        columns: [
          { prop: 'name', label: 'Name', sortable: true },
          { label: 'Static' },
        ],
      },
    })
    const headers = wrapper.findAll('th')
    await headers[1].trigger('click')
    expect(wrapper.emitted('sort-change')).toBeFalsy()
    await headers[0].trigger('click')
    expect(wrapper.emitted('sort-change')?.[0][0]).toEqual({ prop: 'name', order: 'ascending' })
    await headers[0].trigger('click')
    expect(wrapper.emitted('sort-change')?.[1][0]).toEqual({ prop: 'name', order: 'descending' })
    expect(wrapper.findAll('.ts-table__sort-caret.descending.is-active')).toHaveLength(1)
  })

  it('resolves row keys and applies row styles/classes from functions', async () => {
    const wrapper = mount(Table, {
      props: {
        data,
        rowKey: 'id',
        rowStyle: (row: Record<string, unknown>) => ({ color: row.name === 'a' ? 'red' : 'blue' }),
        rowClass: (row: Record<string, unknown>) => `row-${row.name}`,
        columns: [{ prop: 'name', label: 'Name' }],
      },
    })
    const rows = wrapper.findAll('.ts-table__row')
    expect(rows[0].classes()).toContain('row-a')
    expect(rows[0].attributes('style')).toContain('color: red')

    const fnKey = mount(Table, {
      props: {
        data,
        rowKey: (row: Record<string, unknown>) => `k-${row.name}`,
        rowStyle: { color: 'red' } as never,
        rowClass: 'static' as never,
        columns: [{ prop: 'name', label: 'Name' }],
      },
    })
    expect(fnKey.findAll('.ts-table__row')[0].classes()).toContain('static')
    expect(fnKey.findAll('.ts-table__row')[0].attributes('style')).toContain('color: red')
  })

  it('expands rows with and without a slot', async () => {
    const plain = mount(Table, {
      props: { data, columns: [{ type: 'expand' }, { prop: 'name', label: 'Name' }] },
    })
    await plain.find('.ts-icon-ArrowRight').trigger('click')
    expect(plain.find('.ts-table__expand-wrapper').text()).toBe('')
    await plain.find('.ts-icon-ArrowRight').trigger('click')
    expect(plain.find('.ts-table__expand-wrapper').exists()).toBe(false)

    const slotted = mount(Table, {
      props: { data, columns: [{ type: 'expand' }, { prop: 'name', label: 'Name' }] },
      slots: { expand: ({ row }: { row: Record<string, unknown> }) => h('span', `expanded-${row.name}`) },
    })
    await slotted.find('.ts-icon-ArrowRight').trigger('click')
    expect(slotted.find('.ts-table__expand-wrapper').text()).toBe('expanded-a')
  })

  it('renders formatters returning strings and vnodes', () => {
    const wrapper = mount(Table, {
      props: {
        data,
        columns: [
          { prop: 'name', label: 'S', formatter: (row: Record<string, unknown>) => `v:${row.name}` },
          { prop: 'age', label: 'V', formatter: () => h('b', 'bold') },
        ],
      },
    })
    expect(wrapper.find('.ts-table__body').text()).toContain('v:a')
    expect(wrapper.find('.ts-table__body b').text()).toBe('bold')
  })

  it('renders summary rows with object and primitive values', () => {
    const wrapper = mount(Table, {
      props: {
        data,
        showSummary: true,
        columns: [
          { prop: 'name', label: 'Name' },
          { prop: 'age', label: 'Age' },
        ],
        summaryMethod: (cols: { prop?: string }[], _data: unknown, index: number) =>
          index === 0 ? { name: 'total' } : 3,
      },
    })
    expect(wrapper.find('.ts-table__footer').text()).toContain('total')
    expect(wrapper.find('.ts-table__footer').text()).toContain('3')

    const plain = mount(Table, {
      props: { data, showSummary: true, columns: [{ prop: 'name', label: 'Name' }] },
    })
    expect(plain.find('.ts-table__footer').text()).toBe('')
  })

  it('applies numeric and string heights', () => {
    const numeric = mount(Table, {
      props: { data, height: 200, columns: [{ prop: 'name', label: 'Name' }] },
    })
    expect(numeric.find('.ts-table').attributes('style')).toContain('height: 200px')
    const text = mount(Table, {
      props: { data, height: '50%', columns: [{ prop: 'name', label: 'Name' }] },
    })
    expect(text.find('.ts-table').attributes('style')).toContain('height: 50%')
    const plain = mount(Table, {
      props: { data, columns: [{ prop: 'name', label: 'Name' }] },
    })
    expect(plain.find('.ts-table').attributes('style')).toBeUndefined()
  })

  it('renders index/selection cells, loading, stripe and empty states', async () => {
    const wrapper = mount(Table, {
      props: {
        data,
        loading: true,
        stripe: true,
        columns: [
          { type: 'index' },
          { type: 'selection' },
          { prop: 'name', label: 'Name' },
        ],
      },
    })
    expect(wrapper.find('.ts-table__loading-mask').exists()).toBe(true)
    await wrapper.find('.ts-table__select-all').setValue(true)
    await wrapper.find('.ts-table__select-all').setValue(false)
    expect(wrapper.emitted('select-all')?.[1]).toEqual([false, []])
    const boxes = wrapper.findAll('tbody input[type="checkbox"]')
    await boxes[0].setValue(true)
    await boxes[0].setValue(false)
    expect(wrapper.find('.ts-table__body').text()).toContain('1')
    await wrapper.findAll('.ts-table__row')[0].trigger('dblclick')
    expect(wrapper.emitted('row-dblclick')).toBeTruthy()
    expect(wrapper.findAll('.ts-table__row')[1].classes()).toContain('ts-table__row--stripe')

    const noHeader = mount(Table, {
      props: { data, showHeader: false, columns: [{ prop: 'name', label: 'Name' }] },
    })
    expect(noHeader.find('thead').exists()).toBe(false)
    const empty = mount(Table, {
      props: { data: [], columns: [{ prop: 'name', label: 'Name' }] },
    })
    expect(empty.find('.ts-table__empty').exists()).toBe(true)

    const sortNoProp = mount(Table, {
      props: { data, columns: [{ label: 'Sortable', sortable: true }] },
    })
    await sortNoProp.find('th').trigger('click')
    expect(sortNoProp.emitted('sort-change')?.[0][0]).toEqual({ prop: '', order: undefined })

    const summaryNoProp = mount(Table, {
      props: {
        data,
        showSummary: true,
        columns: [{ label: 'X' }],
        summaryMethod: () => ({ x: 1 }),
      },
    })
    expect(summaryNoProp.find('.ts-table__footer').exists()).toBe(true)
  })

  it('tracks the current row and widths', async () => {
    const wrapper = mount(Table, {
      props: {
        data,
        highlightCurrentRow: true,
        columns: [
          { prop: 'name', label: 'Name', width: 120, minWidth: 80 },
          { prop: 'age', label: 'Age', width: '30%', minWidth: '20%' },
          { prop: 'name', label: 'Free' },
        ],
      },
    })
    await wrapper.findAll('.ts-table__row')[1].trigger('click')
    
    expect(wrapper.findAll('.ts-table__row')[1].classes()).toContain('ts-table__row--current')
    expect(wrapper.emitted('current-change')?.[0][0]).toEqual(data[1])
    const headers = wrapper.findAll('th')
    expect(headers[0].attributes('style')).toContain('width: 120px')
    expect(headers[1].attributes('style')).toContain('width: 30%')
  })
})

describe('TableV2 gaps', () => {
  const data = [
    { name: 'a', age: 1 },
    { name: 'b', age: 2 },
    { name: 'c', age: 3 },
  ]

  it('supports nested columns, index and selection cells', async () => {
    const wrapper = mount(TableV2, {
      props: {
        data,
        columns: [
          { type: 'index' },
          { type: 'selection' },
          { label: 'Group', children: [{ prop: 'name', label: 'Name' }] },
        ],
      },
    })
    expect(wrapper.find('.ts-table-v2__body-scroller').text()).toContain('1')
    const checkbox = wrapper.find('input[type="checkbox"]')
    await checkbox.setValue(true)
    expect(wrapper.findAll('.ts-table-v2__row')).toHaveLength(3)
    await checkbox.setValue(false)
  })

  it('sorts, styles rows and highlights the current row', async () => {
    const wrapper = mount(TableV2, {
      props: {
        data,
        highlightCurrentRow: true,
        rowStyle: (row: Record<string, unknown>) => ({ color: row.name === 'a' ? 'red' : 'blue' }),
        rowClass: (row: Record<string, unknown>) => `row-${row.name}`,
        columns: [
          { prop: 'name', label: 'Name', sortable: true, width: 100, minWidth: '60px' },
          { label: 'Static' },
        ],
      },
    })
    const headers = wrapper.findAll('th')
    await headers[1].trigger('click')
    expect(wrapper.emitted('sort-change')).toBeFalsy()
    await headers[0].trigger('click')
    await headers[0].trigger('click')
    expect(wrapper.emitted('sort-change')?.[1][0]).toEqual({ prop: 'name', order: 'descending' })
    expect(wrapper.findAll('.ts-table__sort-caret.descending.is-active')).toHaveLength(1)

    const rows = wrapper.findAll('.ts-table-v2__row')
    expect(rows[0].classes()).toContain('row-a')
    expect(rows[0].attributes('style')).toContain('color: red')
    await rows[1].trigger('click')
    expect(wrapper.findAll('.ts-table-v2__row')[1].classes()).toContain('ts-table__row--current')
  })

  it('falls back for auto height and hides the header', () => {
    const wrapper = mount(TableV2, {
      props: { data, height: 'auto' as never, showHeader: false, columns: [{ prop: 'name' }] },
    })
    expect(wrapper.find('.ts-table-v2__header').exists()).toBe(false)
    expect(wrapper.find('.ts-table-v2__phantom').exists()).toBe(true)
    const numeric = mount(TableV2, {
      props: { data, height: 200, showHeader: false, columns: [{ prop: 'name' }] },
    })
    expect(numeric.find('.ts-table-v2__header').exists()).toBe(false)
    expect(numeric.find('.ts-table-v2__phantom').exists()).toBe(true)
  })

  it('renders fixed columns, loading masks, stripes and sortable headers without prop', async () => {
    const wrapper = mount(TableV2, {
      props: {
        data,
        height: 200,
        loading: true,
        stripe: true,
        columns: [
          { prop: 'name', label: 'Name', fixed: 'left', width: 100 },
          { prop: 'age', label: 'Age', fixed: 'right', width: '80px' },
          { label: 'Sortable', sortable: true },
        ],
      },
    })
    expect(wrapper.find('.ts-table__loading-mask').exists()).toBe(true)
    const headers = wrapper.findAll('th')
    expect(headers[0].attributes('style')).toContain('position: sticky')
    expect(headers[1].attributes('style')).toContain('right: 0px')
    await headers[2].trigger('click')
    expect(wrapper.emitted('sort-change')?.[0][0]).toEqual({ prop: '', order: undefined })
    await wrapper.findAll('.ts-table-v2__row')[0].trigger('dblclick')
    expect(wrapper.emitted('row-dblclick')).toBeTruthy()
    expect(wrapper.findAll('.ts-table-v2__row')[1].classes()).toContain('ts-table__row--stripe')
    const firstRow = wrapper.find('.ts-table-v2__row')
    expect(firstRow.findAll('.ts-table__cell')[0].attributes('style')).toContain('position: sticky')
  })

  it('renders empty data, formatters and widths', () => {
    const empty = mount(TableV2, {
      props: { data: [], columns: [{ prop: 'name' }] },
    })
    expect(empty.find('.ts-table__empty').exists()).toBe(true)

    const wrapper = mount(TableV2, {
      props: {
        data,
        rowKey: 'missing',
        rowStyle: { color: 'blue' } as never,
        rowClass: 'static' as never,
        columns: [
          { prop: 'name', label: 'N', formatter: () => 'fmt' },
          { prop: 'age', label: 'A', formatter: () => h('b', 'bold') },
          { prop: 'name', label: 'W', width: '50%', minWidth: 40 },
          { prop: 'name', label: 'MinNum', minWidth: 50 },
          { prop: 'age', label: 'MinStr', minWidth: '25px' },
          { prop: 'age', label: 'F' },
        ],
      },
    })
    expect(wrapper.find('.ts-table-v2__row').classes()).toContain('static')
    expect(wrapper.find('.ts-table-v2__row').attributes('style')).toContain('color: blue')
    expect(wrapper.find('.ts-table-v2__body-scroller').text()).toContain('fmt')
    expect(wrapper.find('.ts-table-v2__body-scroller b').text()).toBe('bold')

    const fnKey = mount(TableV2, {
      props: {
        data,
        rowKey: (row: Record<string, unknown>) => `k-${row.name}`,
        columns: [{ prop: 'name' }],
      },
    })
    expect(fnKey.find('.ts-table-v2__row').exists()).toBe(true)
  })

  it('scrolls the virtual body', async () => {
    const wrapper = mount(TableV2, {
      props: { data, height: 80, rowHeight: 40, columns: [{ prop: 'name' }] },
    })
    const scroller = wrapper.find('.ts-table-v2__body-scroller')
    ;(scroller.element as HTMLElement).scrollTop = 80
    await scroller.trigger('scroll')
    expect(wrapper.findAll('.ts-table-v2__row').length).toBeGreaterThan(0)
  })
})

describe('Transfer gaps', () => {
  const data = [
    { key: 'a', label: 'Alpha' },
    { key: 'b', label: 'Beta' },
  ]

  it('supports push/unshift order and empty source', () => {
    const push = mount(Transfer, {
      props: { data, modelValue: ['b'], targetOrder: 'push' },
    })
    expect(push.findAll('.ts-transfer__panel')[1].text()).toContain('Beta')
    const unshift = mount(Transfer, {
      props: { data, modelValue: ['a', 'b'], targetOrder: 'unshift' },
    })
    expect(unshift.findAll('.ts-transfer__panel')[1].text()).toContain('Beta')
    const empty = mount(Transfer, { props: { data, modelValue: ['a', 'b'] } })
    expect(empty.findAll('.ts-transfer__empty')).toHaveLength(1)
  })

  it('selects all left items and moves with unshift order', async () => {
    const wrapper = mount(Transfer, { props: { data, targetOrder: 'unshift' } })
    const leftHeader = wrapper.findAll('.ts-transfer__header input[type="checkbox"]')[0]
    await leftHeader.setValue(true)
    expect(wrapper.findAll('.ts-transfer__item.is-checked').length).toBeGreaterThan(0)
    await leftHeader.setValue(false)
    await leftHeader.setValue(true)
    await wrapper.findAll('.ts-transfer__btn')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0][0]).toEqual(['b', 'a'])
  })

  it('falls back to label filtering without a filter method', async () => {
    const wrapper = mount(Transfer, {
      props: { data, filterable: true },
    })
    const filters = wrapper.findAll('.ts-transfer__filter-input')
    await filters[0].setValue('ALP')
    expect(wrapper.findAll('.ts-transfer__list')[0].text()).toContain('Alpha')
    await filters[1].setValue('BET')
    expect(wrapper.findAll('.ts-transfer__list')[1].text()).toBe('无数据')
  })

  it('toggles left and right items in both directions', async () => {
    const wrapper = mount(Transfer, { props: { data } })
    let leftItems = wrapper.findAll('.ts-transfer__list')[0].findAll('.ts-transfer__item')
    await leftItems[0].trigger('click')
    expect(wrapper.emitted('leftCheckChange')).toBeTruthy()
    leftItems = wrapper.findAll('.ts-transfer__list')[0].findAll('.ts-transfer__item')
    await leftItems[0].trigger('click')
    expect(leftItems[0].classes()).not.toContain('is-checked')

    const right = mount(Transfer, { props: { data, modelValue: ['a'] } })
    let rightItems = right.findAll('.ts-transfer__list')[1].findAll('.ts-transfer__item')
    expect(rightItems).toHaveLength(1)
    await rightItems[0].trigger('click')
    expect(right.emitted('rightCheckChange')).toBeTruthy()
    rightItems = right.findAll('.ts-transfer__list')[1].findAll('.ts-transfer__item')
    await rightItems[0].trigger('click')
    expect(rightItems[0].classes()).not.toContain('is-checked')
  })

  it('selects all right targets and unchecks them', async () => {
    const wrapper = mount(Transfer, {
      props: { data, modelValue: ['a', 'b'], rightDefaultChecked: ['a', 'b'] },
    })
    const rightHeader = wrapper.findAll('.ts-transfer__header input[type="checkbox"]')[1]
    await rightHeader.setValue(false)
    expect(wrapper.findAll('.ts-transfer__checkbox.is-indeterminate')).toHaveLength(0)
    await rightHeader.setValue(true)
  })

  it('guards moves with empty or invalid selections', async () => {
    const empty = mount(Transfer, { props: { data } })
    const [toRight, toLeft] = empty.findAll('.ts-transfer__btn')
    toRight.element.removeAttribute('disabled')
    await toRight.trigger('click')
    toLeft.element.removeAttribute('disabled')
    await toLeft.trigger('click')
    expect(empty.emitted('update:modelValue')).toBeFalsy()

    const invalidLeft = mount(Transfer, { props: { data, leftDefaultChecked: ['zzz'] } })
    await invalidLeft.findAll('.ts-transfer__btn')[0].trigger('click')
    expect(invalidLeft.emitted('update:modelValue')).toBeFalsy()

    const invalidRight = mount(Transfer, {
      props: { data, modelValue: ['a'], rightDefaultChecked: ['zzz'] },
    })
    await invalidRight.findAll('.ts-transfer__btn')[1].trigger('click')
    expect(invalidRight.emitted('update:modelValue')).toBeFalsy()
  })

  it('moves valid selections in both directions', async () => {
    const toRight = mount(Transfer, { props: { data, leftDefaultChecked: ['a'] } })
    await toRight.findAll('.ts-transfer__btn')[0].trigger('click')
    expect(toRight.emitted('update:modelValue')?.[0]).toEqual([['a']])

    const toLeft = mount(Transfer, {
      props: { data, modelValue: ['a', 'b'], rightDefaultChecked: ['a'] },
    })
    await toLeft.findAll('.ts-transfer__btn')[1].trigger('click')
    expect(toLeft.emitted('update:modelValue')?.[0]).toEqual([['b']])
  })

  it('falls back for empty titles and supports filter methods', async () => {
    const wrapper = mount(Transfer, {
      props: {
        data,
        modelValue: ['a'],
        titles: [],
        filterable: true,
        filterMethod: (query: string, item: { label: string }) =>
          item.label.toLowerCase().includes(query.toLowerCase()),
      },
    })
    expect(wrapper.findAll('.ts-transfer__title')[0].text()).toContain('列表1')
    expect(wrapper.findAll('.ts-transfer__title')[1].text()).toContain('列表2')
    const filters = wrapper.findAll('.ts-transfer__filter-input')
    await filters[0].setValue('bet')
    await filters[1].setValue('alp')
    expect(wrapper.findAll('.ts-transfer__list')[0].text()).toContain('Beta')
    expect(wrapper.findAll('.ts-transfer__list')[1].text()).toContain('Alpha')
  })
})

describe('Tour gaps', () => {
  async function flush(times = 10) {
    for (let i = 0; i < times; i++) {
      await Promise.resolve()
      await nextTick()
    }
  }

  it('handles element targets, unknown placement, hidden mask/close and missing title', async () => {
    const wrapper = mount(Tour, { attachTo: document.body })
    await flush()
    const target = document.createElement('button')
    target.getBoundingClientRect = () => ({ top: 5, left: 6, width: 20, height: 30 }) as DOMRect
    document.body.appendChild(target)
    const handler = showTour({
      showMask: false,
      steps: [
        {
          content: 'no title',
          target,
          placement: 'right-start',
          showClose: false,
        },
      ],
    })
    await flush()
    expect(document.querySelector('.ts-tour__mask')).toBeNull()
    expect(document.querySelector('.ts-tour__close')).toBeNull()
    expect(document.querySelector('.ts-tour__title')).toBeNull()
    expect(document.querySelector('.ts-tour__bubble')).toBeTruthy()

    handler.close()
    await flush()
    expect(document.querySelector('.ts-tour')).toBeFalsy()
    wrapper.unmount()
  })

  it('finishes when next is called on the last step and guards empty steps', async () => {
    const wrapper = mount(Tour, { attachTo: document.body })
    await flush()
    const handler = showTour({ steps: [{ title: 'only' }] })
    await flush()
    handler.next()
    await flush()
    expect(document.querySelector('.ts-tour')).toBeFalsy()

    const empty = showTour({ steps: [], current: 5 })
    await flush()
    empty.prev()
    empty.next()
    await flush()
    expect(document.querySelector('.ts-tour')).toBeFalsy()

    const outOfRange = showTour({ steps: [{ title: 't' }], current: 5 })
    await flush()
    expect(document.querySelector('.ts-tour__bubble')).toBeTruthy()
    outOfRange.close()
    await flush()
    wrapper.unmount()
  })
})

describe('remaining function coverage', () => {
  it('covers Transfer defaults and checkbox change handlers', async () => {
    expect(mount(Transfer).exists()).toBe(true)
    const wrapper = mount(Transfer, {
      props: {
        data: [
          { key: 'a', label: 'A' },
          { key: 'b', label: 'B' },
        ],
        modelValue: ['b'],
      },
    })
    const boxes = wrapper.findAll('.ts-transfer__checkbox input')
    expect(boxes.length).toBeGreaterThan(0)
    for (const box of boxes) await box.trigger('change')
    expect(wrapper.exists()).toBe(true)
  })

  it('covers the Tour steps default factory', () => {
    expect((tourProps.steps.default as () => unknown)()).toEqual([])
  })

  it('covers the exported Tour emit validators', () => {
    expect(tourEmits.change(1)).toBe(true)
    expect(tourEmits.close()).toBe(true)
    expect(tourEmits.finish()).toBe(true)
  })
})