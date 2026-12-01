import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Pagination } from '../src/pagination/Pagination'

describe('Pagination', () => {
  it('renders total text', () => {
    const wrapper = mount(Pagination, {
      props: { total: 100, layout: 'total' },
    })
    expect(wrapper.text()).toContain('共 100 条')
  })

  it('renders pager with correct pages', () => {
    const wrapper = mount(Pagination, {
      props: { total: 50, pageSize: 10, layout: 'pager' },
    })
    const pages = wrapper.findAll('.ts-pagination__page')
    expect(pages.length).toBe(5)
    expect(pages[0].text()).toBe('1')
  })

  it('emits currentChange when clicking a page', async () => {
    const wrapper = mount(Pagination, {
      props: { total: 50, pageSize: 10, layout: 'pager' },
    })
    const pages = wrapper.findAll('.ts-pagination__page')
    await pages[2].trigger('click')
    expect(wrapper.emitted('currentChange')).toBeTruthy()
    expect(wrapper.emitted('update:currentPage')).toBeTruthy()
  })

  it('prev button triggers prevClick', async () => {
    const wrapper = mount(Pagination, {
      props: { total: 50, pageSize: 10, currentPage: 3, layout: 'prev' },
    })
    const prevBtn = wrapper.find('.ts-pagination__prev')
    await prevBtn.trigger('click')
    expect(wrapper.emitted('prevClick')).toBeTruthy()
  })

  it('next button triggers nextClick', async () => {
    const wrapper = mount(Pagination, {
      props: { total: 50, pageSize: 10, currentPage: 1, layout: 'next' },
    })
    const nextBtn = wrapper.find('.ts-pagination__next')
    await nextBtn.trigger('click')
    expect(wrapper.emitted('nextClick')).toBeTruthy()
  })

  it('prev button disabled at first page', () => {
    const wrapper = mount(Pagination, {
      props: { total: 50, pageSize: 10, currentPage: 1, layout: 'prev' },
    })
    const prevBtn = wrapper.find('.ts-pagination__prev')
    expect(prevBtn.attributes('disabled')).toBeDefined()
  })

  it('next button disabled at last page', () => {
    const wrapper = mount(Pagination, {
      props: { total: 50, pageSize: 10, currentPage: 5, layout: 'next' },
    })
    const nextBtn = wrapper.find('.ts-pagination__next')
    expect(nextBtn.attributes('disabled')).toBeDefined()
  })

  it('page-size select triggers sizeChange', async () => {
    const wrapper = mount(Pagination, {
      props: { total: 100, layout: 'sizes', pageSizes: [10, 20, 50] },
    })
    const select = wrapper.find('.ts-pagination__sizes')
    await select.setValue(20)
    expect(wrapper.emitted('sizeChange')).toBeTruthy()
    expect(wrapper.emitted('update:pageSize')).toBeTruthy()
  })

  it('hideOnSinglePage hides when only 1 page', () => {
    const wrapper = mount(Pagination, {
      props: { total: 5, pageSize: 10, hideOnSinglePage: true },
    })
    expect(wrapper.find('.ts-pagination').exists()).toBe(false)
  })
})
