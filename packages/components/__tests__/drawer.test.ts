import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, h } from 'vue'
import { Drawer } from '../src/drawer/Drawer'

describe('Drawer', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders root and body', () => {
    const wrapper = mount(Drawer, {
      slots: { default: () => 'content' },
    })
    expect(wrapper.find('.ts-drawer-root').exists()).toBe(true)
    expect(wrapper.find('.ts-drawer__body').text()).toBe('content')
  })

  it('renders title prop', () => {
    const wrapper = mount(Drawer, { props: { title: 'My Drawer' } })
    expect(wrapper.find('.ts-drawer__title').text()).toBe('My Drawer')
  })

  it('renders title slot', () => {
    const wrapper = mount(Drawer, {
      slots: { title: () => h('span', 'Slot Title') },
    })
    expect(wrapper.find('.ts-drawer__title').text()).toBe('Slot Title')
  })

  it('renders footer slot', () => {
    const wrapper = mount(Drawer, {
      slots: { footer: () => 'footer' },
    })
    expect(wrapper.find('.ts-drawer__footer').text()).toBe('footer')
  })

  it('hides close button when showClose=false', () => {
    const wrapper = mount(Drawer, { props: { showClose: false } })
    expect(wrapper.find('.ts-drawer__close').exists()).toBe(false)
  })

  it('emits close and closed when close button clicked', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Drawer)
    await wrapper.find('.ts-drawer__close').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
    vi.advanceTimersByTime(300)
    expect(wrapper.emitted('closed')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
  })

  it('emits close when modal clicked', async () => {
    const wrapper = mount(Drawer)
    await wrapper.find('.ts-modal').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('does not close on modal click when closeOnClickModal=false', async () => {
    const wrapper = mount(Drawer, { props: { closeOnClickModal: false } })
    await wrapper.find('.ts-modal').trigger('click')
    expect(wrapper.emitted('close')).toBeFalsy()
  })

  it('does not render modal when modal=false', () => {
    const wrapper = mount(Drawer, { props: { modal: false } })
    expect(wrapper.find('.ts-modal').exists()).toBe(false)
  })

  it('applies direction class', () => {
    const wrapper = mount(Drawer, { props: { direction: 'ltr' } })
    expect(wrapper.find('.ts-drawer').classes()).toContain('ts-drawer--ltr')
  })

  it('applies size as width for horizontal direction', () => {
    const wrapper = mount(Drawer, { props: { size: 400, direction: 'rtl' } })
    const style = wrapper.find('.ts-drawer').attributes('style')
    expect(style).toContain('width: 400px')
  })

  it('applies size as height for vertical direction', () => {
    const wrapper = mount(Drawer, { props: { size: '50%', direction: 'ttb' } })
    const style = wrapper.find('.ts-drawer').attributes('style')
    expect(style).toContain('height: 50%')
  })

  it('emits open when modelValue changes to true', async () => {
    const wrapper = mount(Drawer, { props: { modelValue: false } })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(wrapper.emitted('open')).toBeTruthy()
  })

  it('calls beforeClose hook before closing', async () => {
    const beforeClose = vi.fn((done: () => void) => done())
    const wrapper = mount(Drawer, { props: { beforeClose } })
    await wrapper.find('.ts-drawer__close').trigger('click')
    expect(beforeClose).toHaveBeenCalled()
    expect(wrapper.emitted('close')).toBeTruthy()
  })
})