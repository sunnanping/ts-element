import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Result } from '../src/result/Result'

describe('Result', () => {
  it('renders with default info icon', () => {
    const wrapper = mount(Result)
    expect(wrapper.find('.ts-result').exists()).toBe(true)
    expect(wrapper.find('.ts-result__icon--info').exists()).toBe(true)
  })

  it('supports success icon', () => {
    const wrapper = mount(Result, { props: { icon: 'success' } })
    expect(wrapper.find('.ts-result__icon--success').exists()).toBe(true)
  })

  it('supports warning icon', () => {
    const wrapper = mount(Result, { props: { icon: 'warning' } })
    expect(wrapper.find('.ts-result__icon--warning').exists()).toBe(true)
  })

  it('supports error icon', () => {
    const wrapper = mount(Result, { props: { icon: 'error' } })
    expect(wrapper.find('.ts-result__icon--error').exists()).toBe(true)
  })

  it('supports title prop', () => {
    const wrapper = mount(Result, { props: { title: '操作成功' } })
    expect(wrapper.text()).toContain('操作成功')
  })

  it('supports subTitle prop', () => {
    const wrapper = mount(Result, { props: { subTitle: '请检查后重试' } })
    expect(wrapper.text()).toContain('请检查后重试')
  })

  it('supports extra prop', () => {
    const wrapper = mount(Result, { props: { extra: '额外信息' } })
    expect(wrapper.text()).toContain('额外信息')
  })

  it('supports icon slot', () => {
    const wrapper = mount(Result, { slots: { icon: '<span class="custom-icon">🌟</span>' } })
    expect(wrapper.find('.custom-icon').exists()).toBe(true)
    expect(wrapper.text()).toContain('🌟')
  })

  it('supports title slot', () => {
    const wrapper = mount(Result, { slots: { title: '<h2 class="big">自定义标题</h2>' } })
    expect(wrapper.find('.big').exists()).toBe(true)
  })

  it('supports subTitle slot', () => {
    const wrapper = mount(Result, { slots: { subTitle: '<p class="sub">副标题内容</p>' } })
    expect(wrapper.find('.sub').exists()).toBe(true)
  })

  it('supports extra slot', () => {
    const wrapper = mount(Result, { slots: { extra: '<button>返回</button>' } })
    expect(wrapper.text()).toContain('返回')
  })
})
