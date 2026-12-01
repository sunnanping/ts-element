import { describe, it, expect, beforeAll } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, h } from 'vue'
import { Backtop } from '../src/backtop/Backtop'

beforeAll(() => {
  ;(window as unknown as { scrollTo: () => void }).scrollTo = () => {}
})

describe('Backtop', () => {
  it('renders root', () => {
    const wrapper = mount(Backtop)
    expect(wrapper.classes()).toContain('ts-backtop')
  })

  it('is hidden before scrolling past visibilityHeight', () => {
    const wrapper = mount(Backtop)
    expect(wrapper.attributes('style')).toContain('display: none')
  })

  it('renders default icon', () => {
    const wrapper = mount(Backtop)
    expect(wrapper.find('i').exists()).toBe(true)
  })

  it('renders custom slot content', () => {
    const wrapper = mount(Backtop, { slots: { default: () => h('span', 'TOP') } })
    expect(wrapper.text()).toContain('TOP')
  })

  it('applies position styles', () => {
    const wrapper = mount(Backtop, { props: { right: '10px', bottom: '20px', zIndex: 99 } })
    const style = wrapper.attributes('style')
    expect(style).toContain('right: 10px')
    expect(style).toContain('bottom: 20px')
    expect(style).toContain('z-index: 99')
  })

  it('emits click when clicked', async () => {
    const wrapper = mount(Backtop)
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
  })

  it('becomes visible when scrolled past threshold', async () => {
    Object.defineProperty(window, 'pageYOffset', { value: 300, configurable: true })
    const wrapper = mount(Backtop, { props: { visibilityHeight: 200 } })
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.attributes('style')).not.toContain('display: none')
    Object.defineProperty(window, 'pageYOffset', { value: 0, configurable: true })
  })
})