import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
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
})
