import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Skeleton, SkeletonItem } from '../src/skeleton/Skeleton'

describe('Skeleton', () => {
  it('renders skeleton with default rows', () => {
    const wrapper = mount(Skeleton)
    const items = wrapper.findAll('.ts-skeleton__item')
    expect(items.length).toBe(3)
  })

  it('supports custom rows count', () => {
    const wrapper = mount(Skeleton, { props: { rows: 5 } })
    const items = wrapper.findAll('.ts-skeleton__item')
    expect(items.length).toBe(5)
  })

  it('supports animated class', () => {
    const wrapper = mount(Skeleton, { props: { animated: true } })
    expect(wrapper.classes()).toContain('ts-skeleton--animated')
  })

  it('supports not animated', () => {
    const wrapper = mount(Skeleton, { props: { animated: false } })
    expect(wrapper.classes()).not.toContain('ts-skeleton--animated')
  })

  it('renders slot content when loading=false', () => {
    const wrapper = mount(Skeleton, {
      props: { loading: false },
      slots: { default: '<div class="actual-content">真实内容</div>' },
    })
    expect(wrapper.text()).toContain('真实内容')
    expect(wrapper.find('.ts-skeleton__content').exists()).toBe(true)
  })

  it('supports aria-busy', () => {
    const wrapper = mount(Skeleton)
    expect(wrapper.attributes('aria-busy')).toBe('true')
  })
})

describe('SkeletonItem', () => {
  it('renders with p variant by default', () => {
    const wrapper = mount(SkeletonItem)
    expect(wrapper.classes()).toContain('ts-skeleton__item--p')
  })

  it('supports h1 variant', () => {
    const wrapper = mount(SkeletonItem, { props: { variant: 'h1' } })
    expect(wrapper.classes()).toContain('ts-skeleton__item--h1')
  })

  it('supports circle variant', () => {
    const wrapper = mount(SkeletonItem, { props: { variant: 'circle' } })
    expect(wrapper.attributes('style')).toContain('border-radius')
  })

  it('supports custom width', () => {
    const wrapper = mount(SkeletonItem, { props: { width: 200 } })
    expect(wrapper.attributes('style')).toContain('200px')
  })

  it('supports custom height', () => {
    const wrapper = mount(SkeletonItem, { props: { height: '3rem' } })
    expect(wrapper.attributes('style')).toContain('3rem')
  })
})
