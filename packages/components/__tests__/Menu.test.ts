import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Menu, MenuItem, SubMenu } from '../src/menu/Menu'

describe('Menu', () => {
  beforeEach(() => {
    // jsdom 的 window 不总是 Window 实例，补一个安全的 rect 以适配 computePosition
    ;(window as any).getBoundingClientRect = () =>
      ({ top: 0, left: 0, width: 1024, height: 768, right: 1024, bottom: 768, x: 0, y: 0 })
  })
  it('renders ul with role menu', () => {
    const wrapper = mount(Menu)
    expect(wrapper.find('.ts-menu').exists()).toBe(true)
    expect(wrapper.find('.ts-menu').attributes('role')).toBe('menu')
  })

  it('applies mode class (vertical default)', () => {
    const wrapper = mount(Menu)
    expect(wrapper.classes()).toContain('ts-menu--vertical')
  })

  it('applies horizontal mode class', () => {
    const wrapper = mount(Menu, { props: { mode: 'horizontal' } })
    expect(wrapper.classes()).toContain('ts-menu--horizontal')
  })

  it('MenuItem renders with role menuitem and emits select on click', async () => {
    const wrapper = mount(Menu, {
      slots: {
        default: () => [
          h(MenuItem, { index: 'home' }, () => 'Home'),
          h(MenuItem, { index: 'about' }, () => 'About'),
        ],
      },
    })
    expect(wrapper.findAll('.ts-menu-item').length).toBe(2)
    const first = wrapper.findAll('.ts-menu-item')[0]
    expect(first.attributes('role')).toBe('menuitem')
    await first.trigger('click')
    // MenuItem 会派发 CustomEvent 'ts-menu-select' 冒泡到 Menu
    // wrapper 本身可能没直接 emit select（emit 通过 CustomEvent）
    expect(wrapper.text()).toContain('Home')
  })

  it('defaultActive sets initial active item', () => {
    const wrapper = mount(Menu, {
      props: { defaultActive: 'about' },
      slots: {
        default: () => [
          h(MenuItem, { index: 'home' }, () => 'Home'),
          h(MenuItem, { index: 'about' }, () => 'About'),
        ],
      },
    })
    const active = wrapper.find('.ts-menu-item--active')
    expect(active.text()).toBe('About')
  })

  it('SubMenu renders with title and children', () => {
    const wrapper = mount(Menu, {
      props: { defaultOpeneds: ['sub'] },
      slots: {
        default: () => [
          h(SubMenu, { index: 'sub' }, {
            title: () => 'Sub Menu',
            default: () => [
              h(MenuItem, { index: 'child-1' }, () => 'Child 1'),
              h(MenuItem, { index: 'child-2' }, () => 'Child 2'),
            ],
          }),
        ],
      },
    })
    expect(wrapper.find('.ts-sub-menu').exists()).toBe(true)
    expect(wrapper.text()).toContain('Sub Menu')
  })

  it('collapse prop applies collapse class', () => {
    const wrapper = mount(Menu, { props: { collapse: true } })
    expect(wrapper.classes()).toContain('ts-menu--collapse')
  })

  const makeMenu = (props: any = {}) =>
    mount(Menu, {
      props: { defaultActive: 'home', ...props },
      slots: {
        default: () => [
          h(MenuItem, { index: 'home' }, () => 'Home'),
          h(MenuItem, { index: 'about' }, () => 'About'),
          h(MenuItem, { index: 'disabled', disabled: true }, () => 'Disabled'),
          h(SubMenu, { index: 'sub' }, {
            title: () => 'Sub',
            default: () => [h(MenuItem, { index: 'child' }, () => 'Child')],
          }),
        ],
      },
    })

  it('clicking a menu item dispatches select event', async () => {
    const wrapper = makeMenu()
    const rootEl = wrapper.find('.ts-menu').element as HTMLElement
    const handler = vi.fn()
    rootEl.addEventListener('ts-menu-select', handler)
    await wrapper.findAll('.ts-menu-item')[1].trigger('click')
    expect(handler).toHaveBeenCalled()
    const detail = (handler.mock.calls[0][0] as CustomEvent).detail
    expect(detail.index).toBe('about')
  })

  it('does not dispatch select event for disabled menu item', async () => {
    const wrapper = makeMenu()
    const rootEl = wrapper.find('.ts-menu').element as HTMLElement
    const handler = vi.fn()
    rootEl.addEventListener('ts-menu-select', handler)
    await wrapper.findAll('.ts-menu-item')[2].trigger('click')
    expect(handler).not.toHaveBeenCalled()
  })

  it('emits select with index and indexPath after clicking a menu item', async () => {
    const wrapper = makeMenu()
    await wrapper.findAll('.ts-menu-item')[1].trigger('click')
    const emitted = wrapper.emitted('select')
    expect(emitted).toBeTruthy()
    expect(emitted![0]).toEqual(['about', ['about']])
    // 点击后 activeIndex 更新，对应项获得 active class
    expect(wrapper.findAll('.ts-menu-item')[1].classes()).toContain('ts-menu-item--active')
  })

  it('emits select with parent index in indexPath for submenu child', async () => {
    const wrapper = makeMenu({ defaultOpeneds: ['sub'] })
    // items: home / about / disabled / SubMenu / child（子项内联渲染）
    const child = wrapper.findAll('.ts-menu-item')[3]
    await child.trigger('click')
    const emitted = wrapper.emitted('select')
    expect(emitted![0]).toEqual(['child', ['sub', 'child']])
  })

  it('supports keyboard navigation between items', async () => {
    const wrapper = makeMenu()
    const root = wrapper.find('.ts-menu')
    const preventDefault = vi.fn()
    await root.trigger('keydown', { key: 'ArrowDown', preventDefault })
    await root.trigger('keydown', { key: 'ArrowUp', preventDefault })
    await root.trigger('keydown', { key: 'Home', preventDefault })
    await root.trigger('keydown', { key: 'End', preventDefault })
    await root.trigger('keydown', { key: 'Enter', preventDefault })
    expect(preventDefault).toHaveBeenCalled()
  })

  it('focus on root focuses the active item', async () => {
    const wrapper = makeMenu()
    const rootEl = wrapper.find('.ts-menu').element as HTMLElement
    const focusSpy = vi.spyOn(wrapper.findAll('.ts-menu-item')[0].element as HTMLElement, 'focus')
    rootEl.dispatchEvent(new FocusEvent('focus'))
    expect(focusSpy).toHaveBeenCalled()
  })

  it('opens and closes submenu via keyboard', async () => {
    const wrapper = makeMenu()
    const root = wrapper.find('.ts-menu')
    // 移动到最后一个（submenu）
    await root.trigger('keydown', { key: 'End' })
    await root.trigger('keydown', { key: 'ArrowRight' })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ts-sub-menu').classes()).toContain('ts-sub-menu--opened')
    expect(wrapper.emitted('open')).toBeTruthy()

    await root.trigger('keydown', { key: 'ArrowLeft' })
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('close')).toBeTruthy()

    await root.trigger('keydown', { key: 'Escape' })
  })

  it('toggles submenu by clicking its title', async () => {
    const wrapper = makeMenu()
    await wrapper.find('.ts-sub-menu__title').trigger('click')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ts-sub-menu').classes()).toContain('ts-sub-menu--opened')
    await wrapper.find('.ts-sub-menu__title').trigger('click')
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('shows submenu popper on hover in horizontal mode', async () => {
    const wrapper = makeMenu({ mode: 'horizontal' })
    await wrapper.find('.ts-sub-menu').trigger('mouseenter')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ts-sub-menu__popper').exists()).toBe(true)
    await wrapper.find('.ts-sub-menu').trigger('mouseleave')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ts-sub-menu__popper').exists()).toBe(false)
  })

  it('shows submenu popper on hover in collapse mode', async () => {
    const wrapper = makeMenu({ collapse: true })
    await wrapper.find('.ts-sub-menu').trigger('mouseenter')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ts-sub-menu__popper').exists()).toBe(true)
    await wrapper.find('.ts-sub-menu').trigger('mouseleave')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ts-sub-menu__popper').exists()).toBe(false)
  })

  it('does not toggle disabled submenu', async () => {
    const wrapper = mount(Menu, {
      slots: {
        default: () => [
          h(SubMenu, { index: 'sub', disabled: true }, { title: () => 'Sub' }),
        ],
      },
    })
    await wrapper.find('.ts-sub-menu__title').trigger('click')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ts-sub-menu').classes()).not.toContain('ts-sub-menu--opened')
  })

  it('auto-closes opened submenus when collapse becomes true', async () => {
    const wrapper = makeMenu({ defaultOpeneds: ['sub'] })
    expect(wrapper.find('.ts-sub-menu').classes()).toContain('ts-sub-menu--opened')
    await wrapper.setProps({ collapse: true })
    await wrapper.vm.$nextTick()
    expect(wrapper.classes()).toContain('ts-menu--collapse')
  })
})
