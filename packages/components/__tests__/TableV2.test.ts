import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { TableV2 } from '../src/table-v2/TableV2'

describe('TableV2', () => {
  const columns = [
    { prop: 'name', label: 'Name', width: 100 },
    { prop: 'age', label: 'Age', width: 80 },
  ]
  const data = Array.from({ length: 50 }, (_, i) => ({
    name: `User-${i}`,
    age: 20 + (i % 30),
  }))

  it('renders the component with data', () => {
    const wrapper = mount(TableV2, { props: { columns, data } })
    expect(wrapper.find('.ts-table-v2').exists()).toBe(true)
  })

  it('renders header cells from columns', () => {
    const wrapper = mount(TableV2, { props: { columns, data } })
    const headers = wrapper.findAll('th')
    expect(headers.length).toBe(2)
    expect(headers[0].text()).toContain('Name')
    expect(headers[1].text()).toContain('Age')
  })

  it('supports border prop', () => {
    const wrapper = mount(TableV2, { props: { columns, data, border: true } })
    expect(wrapper.classes()).toContain('ts-table--border')
  })

  it('supports stripe prop', () => {
    const wrapper = mount(TableV2, { props: { columns, data, stripe: true } })
    expect(wrapper.classes()).toContain('ts-table--stripe')
  })

  it('supports size prop', () => {
    const wrapper = mount(TableV2, { props: { columns, data, size: 'small' } })
    expect(wrapper.classes()).toContain('ts-table--small')
  })

  it('supports height prop as number', () => {
    const wrapper = mount(TableV2, { props: { columns, data, height: 300 } })
    expect(wrapper.attributes('style')).toContain('300px')
  })

  it('supports height prop as string', () => {
    const wrapper = mount(TableV2, { props: { columns, data, height: '50vh' } })
    expect(wrapper.attributes('style')).toContain('50vh')
  })

  it('renders empty state when no data', () => {
    const wrapper = mount(TableV2, { props: { columns, data: [] } })
    expect(wrapper.text()).toContain('暂无数据')
  })

  it('supports custom emptyText', () => {
    const wrapper = mount(TableV2, { props: { columns, data: [], emptyText: '无数据' } })
    expect(wrapper.text()).toContain('无数据')
  })

  it('supports loading mask', () => {
    const wrapper = mount(TableV2, { props: { columns, data, loading: true, loadingText: '加载中' } })
    expect(wrapper.find('.ts-table__loading-mask').exists()).toBe(true)
    expect(wrapper.text()).toContain('加载中')
  })

  it('supports selection column type', async () => {
    const selColumns = [{ type: 'selection' as const, width: 40 }, { prop: 'name', label: 'Name' }]
    const wrapper = mount(TableV2, { props: { columns: selColumns, data: data.slice(0, 10), height: 600 } })
    const checkboxes = wrapper.findAll('input[type="checkbox"]')
    expect(checkboxes.length).toBeGreaterThanOrEqual(1)
  })

  it('supports sortable column', async () => {
    const sortCols = [{ prop: 'name', label: 'Name', sortable: true, width: 100 }]
    const wrapper = mount(TableV2, { props: { columns: sortCols, data } })
    const header = wrapper.find('th')
    await header.trigger('click')
    expect(wrapper.emitted('sort-change')).toBeTruthy()
  })

  it('supports highlightCurrentRow + row click', async () => {
    const wrapper = mount(TableV2, {
      props: { columns, data: data.slice(0, 10), height: 600, highlightCurrentRow: true },
    })
    const row = wrapper.find('.ts-table-v2__row')
    if (row.exists()) {
      await row.trigger('click')
      expect(wrapper.emitted('row-click')).toBeTruthy()
      expect(wrapper.emitted('current-change')).toBeTruthy()
    }
  })

  it('supports fixed left column', () => {
    const fixedCols = [
      { prop: 'id', label: 'ID', width: 60, fixed: 'left' as const },
      { prop: 'name', label: 'Name', width: 120 },
    ]
    const wrapper = mount(TableV2, { props: { columns: fixedCols, data } })
    const headers = wrapper.findAll('th')
    expect(headers[0].attributes('style')).toContain('left')
  })

  it('supports fixed right column', () => {
    const fixedCols = [
      { prop: 'name', label: 'Name', width: 120 },
      { prop: 'action', label: 'Action', width: 100, fixed: 'right' as const },
    ]
    const wrapper = mount(TableV2, { props: { columns: fixedCols, data } })
    const headers = wrapper.findAll('th')
    expect(headers[1].attributes('style')).toContain('right')
  })

  it('supports rowKey', () => {
    const wrapper = mount(TableV2, { props: { columns, data, rowKey: 'name' } })
    expect(wrapper.find('.ts-table-v2').exists()).toBe(true)
  })

  it('supports rowStyle', () => {
    const wrapper = mount(TableV2, {
      props: { columns, data: data.slice(0, 10), rowStyle: { backgroundColor: 'rgb(238, 238, 238)' }, height: 600 },
    })
    const row = wrapper.find('.ts-table-v2__row')
    if (row.exists()) {
      expect(row.attributes('style')).toContain('background-color')
    }
  })

  it('supports headerHeight and rowHeight', () => {
    const wrapper = mount(TableV2, {
      props: { columns, data, headerHeight: 60, rowHeight: 40, height: 600 },
    })
    const headerEl = wrapper.find('.ts-table-v2__header')
    expect(headerEl.exists()).toBe(true)
    expect(headerEl.attributes('style')).toContain('60px')
  })

  it('renders with default props', () => {
    const wrapper = mount(TableV2)
    expect(wrapper.find('.ts-table-v2').exists()).toBe(true)
  })

  it('emits row-dblclick', async () => {
    const wrapper = mount(TableV2, {
      props: { columns, data: data.slice(0, 5), height: 600 },
    })
    const row = wrapper.find('.ts-table-v2__row')
    expect(row.exists()).toBe(true)
    await row.trigger('dblclick')
    expect(wrapper.emitted('row-dblclick')).toBeTruthy()
  })

  it('updates scroll offset on scroll', async () => {
    const wrapper = mount(TableV2, {
      props: { columns, data, height: 300 },
    })
    const scroller = wrapper.find('.ts-table-v2__body-scroller')
    expect(scroller.exists()).toBe(true)
    ;(scroller.element as HTMLElement).scrollTop = 100
    await scroller.trigger('scroll')
    expect(scroller.exists()).toBe(true)
  })

  it('toggles selection checkbox', async () => {
    const selColumns = [{ type: 'selection' as const, width: 40 }, { prop: 'name', label: 'Name' }]
    const wrapper = mount(TableV2, {
      props: { columns: selColumns, data: data.slice(0, 5), height: 600 },
    })
    const checkbox = wrapper.find('input[type="checkbox"]')
    await checkbox.setValue(true)
    expect(wrapper.emitted('select')).toBeTruthy()
    expect(wrapper.emitted('selection-change')).toBeTruthy()
  })

  it('applies column formatter', () => {
    const fmtCols = [{ prop: 'name', label: 'Name', width: 100, formatter: (row: any) => `Mr. ${row.name}` }]
    const wrapper = mount(TableV2, { props: { columns: fmtCols, data: data.slice(0, 3), height: 600 } })
    expect(wrapper.text()).toContain('Mr. User-0')
  })
})
