import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { InfiniteScroll } from '../src/infinite-scroll/InfiniteScroll'

describe('InfiniteScroll', () => {
  const loadMore = vi.fn()

  beforeEach(() => {
    loadMore.mockReset()
  })

  it('renders container', () => {
    const wrapper = mount(InfiniteScroll, {
      props: { loadMore },
      slots: { default: '<div>item 1</div>' },
    })
    expect(wrapper.find('.ts-infinite-scroll').exists()).toBe(true)
  })

  it('renders sentinel element', () => {
    const wrapper = mount(InfiniteScroll, { props: { loadMore } })
    expect(wrapper.find('.ts-infinite-scroll__sentinel').exists()).toBe(true)
  })

  it('renders loading hint by default', () => {
    const wrapper = mount(InfiniteScroll, { props: { loadMore } })
    expect(wrapper.find('.ts-infinite-scroll__loading').exists()).toBe(true)
    expect(wrapper.find('.ts-infinite-scroll__loading').text()).toBe('加载中...')
  })

  it('renders complete hint when complete is true', () => {
    const wrapper = mount(InfiniteScroll, { props: { loadMore, complete: true } })
    expect(wrapper.find('.ts-infinite-scroll__complete').exists()).toBe(true)
    expect(wrapper.find('.ts-infinite-scroll__complete').text()).toBe('没有更多了')
  })

  it('respects enabled prop', () => {
    const wrapper = mount(InfiniteScroll, { props: { loadMore, enabled: false } })
    // Should still render without error even if IntersectionObserver is mocked
    expect(wrapper.find('.ts-infinite-scroll').exists()).toBe(true)
  })
})
