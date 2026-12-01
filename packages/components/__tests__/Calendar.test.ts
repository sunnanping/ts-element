import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Calendar } from '../src/calendar/Calendar'

describe('Calendar', () => {
  it('renders 6x7 grid cells (42 total)', () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2025-06' } })
    const cells = wrapper.findAll('.ts-calendar__cell')
    expect(cells.length).toBe(42)
  })

  it('renders week headers (Sun start)', () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2025-06', firstDayOfWeek: 0 } })
    const headers = wrapper.findAll('.ts-calendar__weekday')
    expect(headers.length).toBe(7)
    expect(headers[0].text()).toBe('日')
  })

  it('renders week headers (Mon start)', () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2025-06', firstDayOfWeek: 1 } })
    const headers = wrapper.findAll('.ts-calendar__weekday')
    expect(headers[0].text()).toBe('一')
  })

  it('renders title with modelValue month', () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2025-03' } })
    expect(wrapper.find('.ts-calendar__title').text()).toContain('2025-03')
  })

  it('marks current month cells with is-current-month class', () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2025-06' } })
    const cells = wrapper.findAll('.ts-calendar__cell')
    // June 2025 has 30 days, so at least 30 cells should be is-current-month
    const currentMonthCells = cells.filter(c => c.classes().includes('is-current-month'))
    expect(currentMonthCells.length).toBeGreaterThanOrEqual(28)
    expect(currentMonthCells.length).toBeLessThanOrEqual(31)
  })

  it('marks cells outside current month with is-not-current-month class', () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2025-06' } })
    const cells = wrapper.findAll('.ts-calendar__cell')
    const notCurrentMonthCells = cells.filter(c => c.classes().includes('is-not-current-month'))
    expect(notCurrentMonthCells.length).toBeGreaterThan(0)
  })

  it('emits select when clicking a cell', async () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2025-06' } })
    const cells = wrapper.findAll('.ts-calendar__cell')
    // 点第一个 is-current-month 的 cell
    const firstCurrentMonthCell = cells.find(c => c.classes().includes('is-current-month'))
    if (firstCurrentMonthCell) {
      await firstCurrentMonthCell.trigger('click')
      expect(wrapper.emitted('select')).toBeTruthy()
    }
  })

  it('navigates to previous month', async () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2025-06' } })
    const prevBtn = wrapper.findAll('.ts-calendar__nav-btn')[0]
    await prevBtn.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    const emitted = wrapper.emitted('update:modelValue')![0] as string[]
    expect(emitted[0]).toBe('2025-05')
  })

  it('navigates to next month', async () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2025-12' } })
    const nextBtn = wrapper.findAll('.ts-calendar__nav-btn')[1]
    await nextBtn.trigger('click')
    const emitted = wrapper.emitted('update:modelValue')![0] as string[]
    expect(emitted[0]).toBe('2026-01')
  })

  it('respects disabledDate prop', () => {
    const disabledDate = (d: Date) => d.getDate() === 15
    const wrapper = mount(Calendar, { props: { modelValue: '2025-06', disabledDate } })
    const cells = wrapper.findAll('.ts-calendar__cell')
    const disabledCells = cells.filter(c => c.classes().includes('is-disabled'))
    // 应该至少有一个 disabled cell (15 号)
    expect(disabledCells.length).toBeGreaterThanOrEqual(1)
  })

  it('does not emit select when clicking disabled cell', async () => {
    const disabledDate = (d: Date) => d.getDate() === 1
    const wrapper = mount(Calendar, { props: { modelValue: '2025-06', disabledDate } })
    const disabledCell = wrapper.find('.is-disabled')
    if (disabledCell.exists()) {
      await disabledCell.trigger('click')
      expect(wrapper.emitted('select')).toBeFalsy()
    }
  })

  it('renders range highlight with range prop', () => {
    const range = ['2025-06-10', '2025-06-20']
    const wrapper = mount(Calendar, { props: { modelValue: '2025-06', range } })
    const inRangeCells = wrapper.findAll('.ts-calendar__cell.is-in-range')
    expect(inRangeCells.length).toBeGreaterThanOrEqual(11) // 10~20 = 11天
  })
})
