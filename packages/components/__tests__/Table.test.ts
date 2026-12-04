import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Table } from '../src/table/Table'

describe('Table', () => {
  const columns = [
    { prop: 'name', label: 'Name' },
    { prop: 'age', label: 'Age' },
  ]
  const data = [
    { name: 'Alice', age: 28 },
    { name: 'Bob', age: 32 },
  ]

  it('renders table rows from data', () => {
    const wrapper = mount(Table, { props: { columns, data } })
    const rows = wrapper.findAll('.ts-table__row')
    expect(rows.length).toBe(2)
  })

  it('renders header cells from columns', () => {
    const wrapper = mount(Table, { props: { columns, data } })
    const headers = wrapper.findAll('th')
    expect(headers.length).toBe(2)
    expect(headers[0].text()).toContain('Name')
    expect(headers[1].text()).toContain('Age')
  })

  it('supports border prop', () => {
    const wrapper = mount(Table, { props: { columns, data, border: true } })
    expect(wrapper.classes()).toContain('ts-table--border')
  })

  it('supports stripe prop', () => {
    const wrapper = mount(Table, { props: { columns, data, stripe: true } })
    expect(wrapper.classes()).toContain('ts-table--stripe')
  })

  it('empty state when no data', () => {
    const wrapper = mount(Table, { props: { columns, data: [] } })
    expect(wrapper.text()).toContain('暂无数据')
  })

  it('supports custom emptyText', () => {
    const wrapper = mount(Table, { props: { columns, data: [], emptyText: '空了' } })
    expect(wrapper.text()).toContain('空了')
  })

  it('supports custom height (number)', () => {
    const wrapper = mount(Table, { props: { columns, data, height: 400 } })
    expect(wrapper.attributes('style')).toContain('400px')
  })

  it('supports custom height (string)', () => {
    const wrapper = mount(Table, { props: { columns, data, height: '50vh' } })
    expect(wrapper.attributes('style')).toContain('50vh')
  })

  it('supports fit prop', () => {
    const wrapper = mount(Table, { props: { columns, data, fit: false } })
    expect(wrapper.classes()).not.toContain('ts-table--fit')
  })

  it('supports size prop', () => {
    const wrapper = mount(Table, { props: { columns, data, size: 'small' } })
    expect(wrapper.classes()).toContain('ts-table--small')
  })

  it('renders loading mask when loading=true', () => {
    const wrapper = mount(Table, { props: { columns, data, loading: true, loadingText: '加载中' } })
    expect(wrapper.find('.ts-table__loading-mask').exists()).toBe(true)
    expect(wrapper.text()).toContain('加载中')
  })

  it('supports showHeader=false', () => {
    const wrapper = mount(Table, { props: { columns, data, showHeader: false } })
    expect(wrapper.find('thead').exists()).toBe(false)
  })

  it('supports selection column type', async () => {
    const selColumns = [{ type: 'selection' as const }, { prop: 'name', label: 'Name' }]
    const wrapper = mount(Table, { props: { columns: selColumns, data } })
    // 表头全选框 + 每行一个复选框
    expect(wrapper.find('.ts-table__select-all').exists()).toBe(true)
    const checkboxes = wrapper.findAll('tbody input[type="checkbox"]')
    expect(checkboxes.length).toBe(2)
    // 点击第一个 checkbox
    await checkboxes[0].setChecked(true)
    expect(wrapper.emitted('select')).toBeTruthy()
    expect(wrapper.emitted('selection-change')).toBeTruthy()
  })

  it('selects all rows via header checkbox and emits selection-change', async () => {
    const selColumns = [{ type: 'selection' as const }, { prop: 'name', label: 'Name' }]
    const wrapper = mount(Table, { props: { columns: selColumns, data } })
    const headerBox = wrapper.find('.ts-table__select-all')

    await headerBox.setValue(true)
    expect(wrapper.emitted('select-all')![0][0]).toBe(true)
    const selectionChange = wrapper.emitted('selection-change')!
    expect(selectionChange[0][0]).toEqual(data)
    wrapper.findAll('tbody input[type="checkbox"]').forEach((box) => {
      expect((box.element as HTMLInputElement).checked).toBe(true)
    })

    await headerBox.setValue(false)
    expect(wrapper.emitted('selection-change')![1][0]).toEqual([])
    wrapper.findAll('tbody input[type="checkbox"]').forEach((box) => {
      expect((box.element as HTMLInputElement).checked).toBe(false)
    })
  })

  it('supports sortable column', async () => {
    const sortCols = [{ prop: 'name', label: 'Name', sortable: true }]
    const wrapper = mount(Table, { props: { columns: sortCols, data } })
    const header = wrapper.find('th')
    await header.trigger('click')
    expect(wrapper.emitted('sort-change')).toBeTruthy()
  })

  it('supports index column type', () => {
    const idxColumns = [{ type: 'index' as const, label: '#' }, { prop: 'name', label: 'Name' }]
    const wrapper = mount(Table, { props: { columns: idxColumns, data } })
    const cells = wrapper.findAll('td')
    // 第一个 row 的 index 应该是 1
    expect(cells[0].text()).toContain('1')
  })

  it('supports expand column type', async () => {
    const expColumns = [{ type: 'expand' as const }, { prop: 'name', label: 'Name' }]
    const wrapper = mount(Table, {
      props: { columns: expColumns, data },
      slots: { expand: ({ row }: any) => h('div', `expanded: ${row.name}`) },
    })
    const expandIcon = wrapper.find('.ts-icon-ArrowRight')
    await expandIcon.trigger('click')
    expect(wrapper.emitted('expand-change')).toBeTruthy()
    expect(wrapper.text()).toContain('expanded: Alice')
  })

  it('supports formatter in column', () => {
    const fmtCols = [{ prop: 'name', label: 'Name', formatter: (row: any) => `Mr. ${row.name}` }]
    const wrapper = mount(Table, { props: { columns: fmtCols, data } })
    expect(wrapper.text()).toContain('Mr. Alice')
  })

  it('supports showSummary + summaryMethod', () => {
    const sumCols = [
      { prop: 'name', label: 'Name' },
      { prop: 'age', label: 'Age' },
    ]
    const wrapper = mount(Table, {
      props: {
        columns: sumCols,
        data,
        showSummary: true,
        // summaryMethod 可以返回对象格式，组件用 col.prop 取值
        summaryMethod: () => ({ name: '合计', age: 60 }),
      },
    })
    expect(wrapper.find('tfoot').exists()).toBe(true)
    expect(wrapper.text()).toContain('合计')
    expect(wrapper.text()).toContain('60')
  })

  it('supports highlightCurrentRow + row click', async () => {
    const wrapper = mount(Table, { props: { columns, data, highlightCurrentRow: true } })
    const row = wrapper.find('.ts-table__row')
    await row.trigger('click')
    expect(wrapper.emitted('row-click')).toBeTruthy()
    expect(wrapper.emitted('current-change')).toBeTruthy()
  })

  it('supports rowKey as string', () => {
    const wrapper = mount(Table, { props: { columns, data, rowKey: 'name' } })
    expect(wrapper.find('.ts-table').exists()).toBe(true)
  })

  it('supports rowKey as function', () => {
    const wrapper = mount(Table, { props: { columns, data, rowKey: (row: any) => row.name } })
    expect(wrapper.find('.ts-table').exists()).toBe(true)
  })

  it('supports rowStyle', () => {
    const wrapper = mount(Table, { props: { columns, data, rowStyle: { backgroundColor: 'rgb(255, 0, 0)' } } })
    const row = wrapper.find('.ts-table__row')
    expect(row.attributes('style')).toContain('background-color')
  })

  it('supports rowClass function', () => {
    const wrapper = mount(Table, {
      props: { columns, data, rowClass: (_row: any, index: number) => index === 0 ? 'first-row' : '' },
    })
    const firstRow = wrapper.find('.ts-table__row')
    expect(firstRow.classes()).toContain('first-row')
  })

  it('renders with default props', () => {
    const wrapper = mount(Table)
    expect(wrapper.find('.ts-table').exists()).toBe(true)
    expect(wrapper.find('.ts-table__empty-text').exists()).toBe(true)
  })

  it('emits row-dblclick when double clicking a row', async () => {
    const wrapper = mount(Table, { props: { columns, data } })
    await wrapper.find('.ts-table__row').trigger('dblclick')
    expect(wrapper.emitted('row-dblclick')).toBeTruthy()
    expect(wrapper.emitted('row-dblclick')?.[0][0]).toEqual(data[0])
  })

  it('toggles selection checkbox on and off', async () => {
    const selColumns = [{ type: 'selection' as const }, { prop: 'name', label: 'Name' }]
    const wrapper = mount(Table, { props: { columns: selColumns, data } })
    const checkbox = () => wrapper.findAll('tbody input[type="checkbox"]')[0]
    await checkbox().setValue(true)
    await checkbox().setValue(false)
    expect(wrapper.emitted('select')!.length).toBe(2)
  })

  it('applies fixed-left class and offset', () => {
    const fixedColumns = [
      { prop: 'name', label: 'Name', width: 100, fixed: 'left' as const },
      { prop: 'age', label: 'Age', width: 80 },
    ]
    const wrapper = mount(Table, { props: { columns: fixedColumns, data } })
    const headers = wrapper.findAll('th')
    expect(headers[0].classes()).toContain('ts-table__cell--fixed-left')
    expect(headers[0].classes()).toContain('is-last-fixed-left')
    expect(headers[0].attributes('style')).toContain('left: 0px')

    const firstRowCells = wrapper.findAll('.ts-table__row')[0].findAll('td')
    expect(firstRowCells[0].classes()).toContain('ts-table__cell--fixed-left')
    expect(firstRowCells[0].classes()).toContain('is-last-fixed-left')
    expect(firstRowCells[0].attributes('style')).toContain('left: 0px')
  })

  it('applies fixed-right class and offset', () => {
    const fixedColumns = [
      { prop: 'name', label: 'Name', width: 100 },
      { prop: 'age', label: 'Age', width: 80, fixed: 'right' as const },
    ]
    const wrapper = mount(Table, { props: { columns: fixedColumns, data } })
    const headers = wrapper.findAll('th')
    expect(headers[1].classes()).toContain('ts-table__cell--fixed-right')
    expect(headers[1].classes()).toContain('is-last-fixed-right')
    expect(headers[1].attributes('style')).toContain('right: 0px')
    expect(headers[0].classes()).not.toContain('ts-table__cell--fixed-right')

    const firstRowCells = wrapper.findAll('.ts-table__row')[0].findAll('td')
    expect(firstRowCells[1].classes()).toContain('ts-table__cell--fixed-right')
    expect(firstRowCells[1].attributes('style')).toContain('right: 0px')
  })

  it('does not apply fixed classes to normal columns', () => {
    const wrapper = mount(Table, { props: { columns, data } })
    wrapper.findAll('th').forEach((header) => {
      expect(header.classes()).not.toContain('ts-table__cell--fixed-left')
      expect(header.classes()).not.toContain('ts-table__cell--fixed-right')
    })
    wrapper.findAll('td').forEach((cell) => {
      expect(cell.classes()).not.toContain('ts-table__cell--fixed-left')
      expect(cell.classes()).not.toContain('ts-table__cell--fixed-right')
    })
  })

  it('accumulates offsets for multiple fixed-left columns', () => {
    const fixedColumns = [
      { prop: 'name', label: 'Name', width: 100, fixed: true },
      { prop: 'age', label: 'Age', width: 120, fixed: 'left' as const },
      { prop: 'city', label: 'City', width: 80 },
    ]
    const wrapper = mount(Table, { props: { columns: fixedColumns, data } })
    const headers = wrapper.findAll('th')
    expect(headers[0].attributes('style')).toContain('left: 0px')
    expect(headers[0].classes()).not.toContain('is-last-fixed-left')
    expect(headers[1].attributes('style')).toContain('left: 100px')
    expect(headers[1].classes()).toContain('is-last-fixed-left')
    expect(headers[2].classes()).not.toContain('ts-table__cell--fixed-left')

    const firstRowCells = wrapper.findAll('.ts-table__row')[0].findAll('td')
    expect(firstRowCells[1].attributes('style')).toContain('left: 100px')
  })

  describe('tree data', () => {
    const treeColumns = [{ prop: 'name', label: 'Name' }]
    const treeData = [
      { id: 1, name: 'Parent', children: [{ id: 2, name: 'Child' }] },
    ]

    it('renders child rows after expanding a tree row', async () => {
      const wrapper = mount(Table, { props: { columns: treeColumns, data: treeData, rowKey: 'id' } })
      expect(wrapper.findAll('.ts-table__row').length).toBe(1)
      expect(wrapper.text()).not.toContain('Child')

      await wrapper.find('.ts-table__tree-expand').trigger('click')

      expect(wrapper.findAll('.ts-table__row').length).toBe(2)
      expect(wrapper.text()).toContain('Child')
      expect(wrapper.emitted('expand-change')).toBeTruthy()
    })

    it('expands all tree rows with defaultExpandAll', () => {
      const wrapper = mount(Table, {
        props: { columns: treeColumns, data: treeData, rowKey: 'id', defaultExpandAll: true },
      })
      expect(wrapper.findAll('.ts-table__row').length).toBe(2)
      expect(wrapper.text()).toContain('Child')
    })

    it('supports custom treeProps.children field and indentation', () => {
      const customData = [{ id: 1, name: 'P', sub: [{ id: 2, name: 'C' }] }]
      const wrapper = mount(Table, {
        props: {
          columns: treeColumns,
          data: customData,
          rowKey: 'id',
          treeProps: { children: 'sub' },
          defaultExpandAll: true,
        },
      })
      expect(wrapper.findAll('.ts-table__row').length).toBe(2)
      const childCell = wrapper.findAll('.ts-table__row')[1].findAll('td')[0]
      expect(childCell.attributes('style')).toContain('padding-left: 24px')
    })
  })

  describe('spanMethod', () => {
    it('merges adjacent cells when colspan is greater than 1', () => {
      const spanColumns = [
        { prop: 'a', label: 'A' },
        { prop: 'b', label: 'B' },
        { prop: 'c', label: 'C' },
      ]
      const wrapper = mount(Table, {
        props: {
          columns: spanColumns,
          data: [{ a: 1, b: 2, c: 3 }],
          spanMethod: ({ rowIndex, columnIndex }: any) =>
            rowIndex === 0 && columnIndex === 0 ? { colspan: 2 } : { rowspan: 1, colspan: 1 },
        },
      })
      const cells = wrapper.findAll('.ts-table__row')[0].findAll('td')
      expect(cells.length).toBe(2)
      expect(cells[0].attributes('colspan')).toBe('2')
    })

    it('does not render a cell when rowspan or colspan is 0', () => {
      const spanColumns = [
        { prop: 'a', label: 'A' },
        { prop: 'b', label: 'B' },
      ]
      const wrapper = mount(Table, {
        props: {
          columns: spanColumns,
          data: [{ a: 1, b: 2 }, { a: 3, b: 4 }],
          spanMethod: ({ rowIndex, columnIndex }: any) =>
            rowIndex === 1 && columnIndex === 0 ? { rowspan: 0, colspan: 0 } : undefined,
        },
      })
      const rowCells = wrapper.findAll('.ts-table__row')
      expect(rowCells[0].findAll('td').length).toBe(2)
      expect(rowCells[1].findAll('td').length).toBe(1)
    })
  })

  describe('grouped header', () => {
    it('renders parent th with correct colspan and leaf headers', () => {
      const multiColumns = [
        { label: 'Group', children: [{ prop: 'a', label: 'A' }, { prop: 'b', label: 'B' }] },
        { prop: 'c', label: 'C' },
      ]
      const wrapper = mount(Table, {
        props: { columns: multiColumns, data: [{ a: 1, b: 2, c: 3 }] },
      })
      const headers = wrapper.findAll('th')
      expect(headers.length).toBe(4)
      const groupHeader = headers.find((header) => header.text().includes('Group'))!
      expect(groupHeader.attributes('colspan')).toBe('2')
      expect(wrapper.findAll('.ts-table__row')[0].findAll('td').length).toBe(3)
    })

    it('only renders sort and selection controls on leaf headers', () => {
      const multiColumns = [
        { label: 'Group', children: [
          { prop: 'a', label: 'A', sortable: true },
          { prop: 'b', label: 'B' },
        ] },
        { type: 'selection' as const },
      ]
      const wrapper = mount(Table, { props: { columns: multiColumns, data: [{ a: 1, b: 2 }] } })
      const headers = wrapper.findAll('th')
      expect(headers.length).toBe(4)
      // 父表头不带排序控件
      expect(headers[0].findAll('.ts-table__sort-caret').length).toBe(0)
      // 叶子列表头带排序控件
      const leafA = headers.find((header) => header.text().includes('A'))!
      expect(leafA.findAll('.ts-table__sort-caret').length).toBe(2)
      // 选择列只出现在最底层
      expect(wrapper.findAll('thead .ts-table__select-all').length).toBe(1)
    })
  })

  describe('resizable columns', () => {
    const resizeColumns = [
      { prop: 'a', label: 'A', width: 100 },
      { prop: 'b', label: 'B', width: 80 },
    ]

    it('renders resize handles for every leaf header when resizable', () => {
      const wrapper = mount(Table, { props: { columns: resizeColumns, data: [{ a: 1, b: 2 }], resizable: true } })
      expect(wrapper.findAll('.ts-table__resize-handle').length).toBe(2)
    })

    it('updates the column width while dragging and clamps to 40px', async () => {
      const wrapper = mount(Table, { props: { columns: resizeColumns, data: [{ a: 1, b: 2 }], resizable: true } })
      const handle = wrapper.findAll('.ts-table__resize-handle')[0]
      ;(handle.element as HTMLElement).dispatchEvent(new MouseEvent('mousedown', { clientX: 100, bubbles: true }))
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 150 }))
      await wrapper.vm.$nextTick()
      expect(wrapper.findAll('th')[0].attributes('style')).toContain('width: 150px')

      document.dispatchEvent(new MouseEvent('mousemove', { clientX: -500 }))
      await wrapper.vm.$nextTick()
      expect(wrapper.findAll('th')[0].attributes('style')).toContain('width: 40px')

      document.dispatchEvent(new MouseEvent('mouseup'))
    })
  })
})
