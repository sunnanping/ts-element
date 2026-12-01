import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Tour } from '../src/tour/Tour'

describe('Tour', () => {
  it('renders nothing initially', () => {
    const wrapper = mount(Tour)
    // 初始状态下 globalState.visible=false 且 globalSteps 空 -> 返回 null
    expect(wrapper.html()).toBe('')
  })

  it('mounts Tour component without props errors', () => {
    const wrapper = mount(Tour)
    // 只要不抛错就算通过
    expect(wrapper.exists()).toBe(true)
  })

  it('has expected name', () => {
    const wrapper = mount(Tour)
    expect(wrapper.vm.$options.name).toBe('TsTour')
  })

  it('supports repeated mount/unmount', () => {
    const w1 = mount(Tour)
    expect(w1.exists()).toBe(true)
    w1.unmount()
    const w2 = mount(Tour)
    expect(w2.exists()).toBe(true)
  })

  it('renders null when global steps are empty', () => {
    const wrapper = mount(Tour)
    // globalSteps 默认是空数组，所以 Tour 应该返回 null
    expect(wrapper.html() === '' || wrapper.html() === null).toBe(true)
  })
})
