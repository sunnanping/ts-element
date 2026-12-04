import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { Scrollbar } from '../src/scrollbar/Scrollbar'

function setMetrics(
  el: HTMLElement,
  metrics: { clientWidth?: number; clientHeight?: number; scrollWidth?: number; scrollHeight?: number },
) {
  for (const [key, value] of Object.entries(metrics)) {
    Object.defineProperty(el, key, { configurable: true, value })
  }
}

async function flushMeasure() {
  // onMounted 内的 nextTick(updateThumb) + 状态更新后的重新渲染
  await nextTick()
  await nextTick()
  await nextTick()
}

describe('Scrollbar', () => {
  it('mounts successfully in jsdom (isClient=true)', () => {
    const wrapper = mount(Scrollbar, { slots: { default: 'scroll content' } })
    expect(wrapper.find('.ts-scrollbar').exists()).toBe(true)
  })

  it('renders native mode when prop is set', () => {
    const wrapper = mount(Scrollbar, { props: { native: true }, slots: { default: 'native content' } })
    expect(wrapper.classes()).toContain('ts-scrollbar--native')
  })

  it('applies height style', () => {
    const wrapper = mount(Scrollbar, { props: { height: '200px' }, slots: { default: 'content' } })
    const wrap = wrapper.find('.ts-scrollbar__wrap')
    expect(wrap.attributes('style')).toContain('height')
  })

  it('accepts number height', () => {
    const wrapper = mount(Scrollbar, { props: { height: 300 }, slots: { default: 'content' } })
    const wrap = wrapper.find('.ts-scrollbar__wrap')
    expect(wrap.attributes('style')).toContain('300px')
  })

  it('renders view div with slot content', () => {
    const wrapper = mount(Scrollbar, { slots: { default: 'my scrollable content' } })
    const view = wrapper.find('.ts-scrollbar__view')
    expect(view.text()).toBe('my scrollable content')
  })

  it('adds is-always class to thumb when always is true', async () => {
    const wrapper = mount(Scrollbar, { props: { always: true }, slots: { default: 'content' } })
    const wrap = wrapper.find('.ts-scrollbar__wrap').element as HTMLElement
    setMetrics(wrap, { clientHeight: 100, scrollHeight: 300, clientWidth: 100, scrollWidth: 100 })
    await flushMeasure()

    const thumb = wrapper.find('.ts-scrollbar__bar--vertical .ts-scrollbar__thumb')
    expect(thumb.exists()).toBe(true)
    expect(thumb.classes()).toContain('is-always')
    expect(wrapper.find('.ts-scrollbar__bar--vertical').classes()).toContain('is-always')
  })

  it('renders horizontal thumb when content overflows horizontally', async () => {
    const wrapper = mount(Scrollbar, { slots: { default: 'content' } })
    const wrap = wrapper.find('.ts-scrollbar__wrap').element as HTMLElement
    setMetrics(wrap, { clientWidth: 100, scrollWidth: 300, clientHeight: 100, scrollHeight: 100 })
    await flushMeasure()

    const bar = wrapper.find('.ts-scrollbar__bar--horizontal')
    expect(bar.exists()).toBe(true)
    expect(bar.find('.ts-scrollbar__thumb').exists()).toBe(true)
  })
})
