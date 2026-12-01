import { describe, it, expect, afterAll } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { Affix } from '../src/affix/Affix'

// 同步执行 rAF 回调，便于在 jsdom 中断言挂载后的滚动计算
const originalRaf = globalThis.requestAnimationFrame
globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => {
  cb(0)
  return 0
}) as typeof globalThis.requestAnimationFrame

describe('Affix', () => {
  it('renders default slot', () => {
    const wrapper = mount(Affix, { slots: { default: () => 'content' } })
    expect(wrapper.text()).toContain('content')
  })

  it('renders wrapper and content classes', () => {
    const wrapper = mount(Affix)
    expect(wrapper.classes()).toContain('ts-affix-wrapper')
    expect(wrapper.find('.ts-affix').exists()).toBe(true)
  })

  it('applies custom class and style', () => {
    const wrapper = mount(Affix, { props: { class: 'custom', style: 'color: red' } })
    expect(wrapper.classes()).toContain('custom')
    expect(wrapper.attributes('style')).toContain('color: red')
  })

  it('emits scroll event after mount', () => {
    const wrapper = mount(Affix)
    expect(wrapper.emitted('scroll')).toBeTruthy()
  })

  it('becomes fixed when scrolled past offsetTop', async () => {
    const wrapper = mount(Affix, { props: { offsetTop: 10 } })
    await nextTick()
    expect(wrapper.find('.ts-affix').classes()).toContain('ts-affix--fixed')
    expect(wrapper.emitted('change')![0]).toEqual([true])
  })

  it('handles offsetBottom prop', () => {
    const wrapper = mount(Affix, { props: { offsetBottom: 20 } })
    expect(wrapper.find('.ts-affix').exists()).toBe(true)
    expect(wrapper.emitted('scroll')).toBeTruthy()
  })

  it('uses target selector when provided', () => {
    const el = document.createElement('div')
    el.id = 'affix-target'
    document.body.appendChild(el)
    const wrapper = mount(Affix, { props: { target: '#affix-target' } })
    expect(wrapper.find('.ts-affix').exists()).toBe(true)
    document.body.removeChild(el)
  })

  afterAll(() => {
    globalThis.requestAnimationFrame = originalRaf
  })
})