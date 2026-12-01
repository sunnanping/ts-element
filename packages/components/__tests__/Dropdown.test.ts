import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { Dropdown, DropdownItem, DropdownMenu } from '../src/dropdown/Dropdown'

describe('Dropdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders trigger slot', () => {
    const wrapper = mount(Dropdown, {
      slots: { trigger: () => h('button', {}, 'Click Me') },
    })
    expect(wrapper.text()).toContain('Click Me')
  })

  it('click trigger opens dropdown', async () => {
    const wrapper = mount(Dropdown, {
      props: { trigger: 'click' },
      slots: {
        trigger: () => h('button', {}, 'Open'),
        default: () => [
          h(DropdownItem, { command: 'edit' }, () => 'Edit'),
          h(DropdownItem, { command: 'delete' }, () => 'Delete'),
        ],
      },
    })
    await wrapper.find('.ts-dropdown').trigger('click')
    await vi.runAllTimersAsync()
    const popper = wrapper.find('.ts-dropdown__popper')
    expect(popper.exists()).toBe(true)
    expect(wrapper.emitted('visibleChange')).toBeTruthy()
  })

  it('DropdownItem click emits click with command', async () => {
    const wrapper = mount(DropdownItem, {
      props: { command: 'save' },
      slots: { default: 'Save' },
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
    expect(wrapper.emitted('click')?.[0]?.[0]).toBe('save')
  })

  it('disabled DropdownItem does not emit click', async () => {
    const wrapper = mount(DropdownItem, {
      props: { command: 'x', disabled: true },
      slots: { default: 'X' },
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeFalsy()
    expect(wrapper.classes()).toContain('ts-dropdown-menu__item--disabled')
  })

  it('DropdownMenu renders ul with items', () => {
    const wrapper = mount(DropdownMenu, {
      slots: { default: () => [h('li', {}, 'Item 1'), h('li', {}, 'Item 2')] },
    })
    expect(wrapper.find('.ts-dropdown-menu').exists()).toBe(true)
    expect(wrapper.findAll('li').length).toBe(2)
  })

  it('placement prop accepted', () => {
    const wrapper = mount(Dropdown, {
      props: { placement: 'top-end' },
      slots: { trigger: () => h('button', {}, 'T') },
    })
    expect(wrapper.props('placement')).toBe('top-end')
  })

  it('hover trigger shows after showTimeout and hides on leave', async () => {
    const wrapper = mount(Dropdown, {
      props: { trigger: 'hover', showTimeout: 100 },
      slots: {
        trigger: () => h('button', {}, 'Hover'),
        default: () => [h(DropdownItem, { command: 'a' }, () => 'A')],
      },
    })
    await wrapper.find('.ts-dropdown').trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(100)
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(true)

    // 移到 popper 上会取消隐藏定时器
    await wrapper.find('.ts-dropdown__popper').trigger('mouseenter')
    await wrapper.find('.ts-dropdown__popper').trigger('mouseleave')
    await vi.advanceTimersByTimeAsync(100)
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(false)
  })

  it('clicking a slot menu item emits command and hides popper', async () => {
    const wrapper = mount(Dropdown, {
      props: { trigger: 'click' },
      slots: {
        trigger: () => h('button', {}, 'Open'),
        default: () => [h(DropdownItem, { command: 'edit' }, () => 'Edit')],
      },
    })
    await wrapper.find('.ts-dropdown').trigger('click')
    await vi.runAllTimersAsync()
    await wrapper.find('.ts-dropdown-menu__item').trigger('click')
    expect(wrapper.emitted('command')?.[0]).toEqual(['edit'])
    await vi.runAllTimersAsync()
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(false)
  })

  it('exposes showCommand/hide and renders dynamic items', async () => {
    const wrapper = mount(Dropdown, {
      slots: { trigger: () => h('button', {}, 'Fn') },
    })
    ;(wrapper.vm as any).showCommand([
      { command: 'one', label: 'One' },
      { command: 'two', label: 'Two', disabled: true, divided: true },
    ])
    await vi.runAllTimersAsync()
    await nextTick()
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(true)
    expect(wrapper.findAll('.ts-dropdown-menu__item').length).toBe(2)
    expect((wrapper.vm as any).visible).toBe(true)

    await wrapper.findAll('.ts-dropdown-menu__item')[0].trigger('click')
    expect(wrapper.emitted('command')?.[0]).toEqual(['one'])

    ;(wrapper.vm as any).showCommand({ command: 'three', label: 'Three' })
    await nextTick()
    ;(wrapper.vm as any).hide()
    await nextTick()
    expect((wrapper.vm as any).visible).toBe(false)
  })

  it('click outside closes a click-triggered dropdown', async () => {
    const wrapper = mount(Dropdown, {
      props: { trigger: 'click' },
      slots: {
        trigger: () => h('button', {}, 'Open'),
        default: () => [h(DropdownItem, { command: 'x' }, () => 'X')],
      },
    })
    await wrapper.find('.ts-dropdown').trigger('click')
    await vi.runAllTimersAsync()
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(true)
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-dropdown__popper').exists()).toBe(false)
  })
})
