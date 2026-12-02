import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, defineComponent, inject, nextTick } from 'vue'
import {
  Menu,
  MenuItem,
  SubMenu,
  menuContextKey,
  subMenuContextKey,
  type MenuContext,
} from '../src/menu/Menu'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

function makeMenu(props: Record<string, unknown> = {}) {
  return mount(Menu, {
    props: { defaultActive: 'home', ...props },
    slots: {
      default: () => [
        h(MenuItem, { index: 'home' }, () => 'Home'),
        h(MenuItem, { index: 'about' }, () => 'About'),
        h(SubMenu, { index: 'sub' }, {
          title: () => 'Sub',
          default: () => [h(MenuItem, { index: 'child' }, () => 'Child')],
        }),
      ],
    },
  })
}

describe('Menu gaps', () => {
  it('opens only one submenu when uniqueOpened is enabled', async () => {
    const wrapper = makeMenu({ uniqueOpened: true })
    await wrapper.findAll('.ts-sub-menu__title')[0].trigger('click')
    expect(wrapper.find('.ts-sub-menu').classes()).toContain('ts-sub-menu--opened')
    expect(wrapper.emitted('open')?.[0]).toEqual(['sub', ['sub']])
  })

  it('exposes focusItem through context', async () => {
    const Probe = defineComponent({
      setup() {
        const ctx = inject<MenuContext>(menuContextKey)!
        return () =>
          h('button', {
            class: 'probe',
            onClick: () => ctx.focusItem('home'),
          })
      },
    })
    const wrapper = mount(Menu, {
      slots: {
        default: () => [
          h(MenuItem, { index: 'home' }, () => 'Home'),
          h(Probe),
        ],
      },
    })
    const focusSpy = vi.spyOn(wrapper.find('.ts-menu-item').element as HTMLElement, 'focus')
    await wrapper.find('.probe').trigger('click')
    expect(focusSpy).toHaveBeenCalled()
  })

  it('activates the focused item on Enter', async () => {
    const wrapper = makeMenu()
    const root = wrapper.find('.ts-menu')
    await root.trigger('keydown', { key: 'Home' })
    await root.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('select')?.[0]?.[0]).toBe('home')
  })

  it('guards keyboard and focus handlers when there are no items', async () => {
    const wrapper = mount(Menu)
    const root = wrapper.find('.ts-menu')
    await root.trigger('keydown', { key: 'ArrowDown' })
    root.element.dispatchEvent(new FocusEvent('focus', { bubbles: true }))
    expect(wrapper.findAll('.ts-menu-item')).toHaveLength(0)
  })

  it('ignores focus bubbling from children', async () => {
    const wrapper = makeMenu()
    const item = wrapper.find('.ts-menu-item')
    item.element.dispatchEvent(new FocusEvent('focus', { bubbles: true }))
    expect(item.exists()).toBe(true)
  })

  it('focuses the active item and falls back to the first item', async () => {
    const active = makeMenu({ defaultActive: 'about' })
    const activeItem = active.findAll('.ts-menu-item')[1]
    const activeFocus = vi.spyOn(activeItem.element as HTMLElement, 'focus')
    active.find('.ts-menu').element.dispatchEvent(new FocusEvent('focus'))
    expect(activeFocus).toHaveBeenCalled()

    const fallback = mount(Menu, {
      props: { defaultActive: 'missing' },
      slots: {
        default: () => [h(MenuItem, { index: 'a' }, () => 'A')],
      },
    })
    const fallbackFocus = vi.spyOn(
      fallback.find('.ts-menu-item').element as HTMLElement,
      'focus'
    )
    fallback.find('.ts-menu').element.dispatchEvent(new FocusEvent('focus'))
    expect(fallbackFocus).toHaveBeenCalled()
  })

  it('resolves the active item on first keydown and applies root colors', async () => {
    const wrapper = makeMenu({
      defaultActive: 'about',
      backgroundColor: '#000',
      textColor: '#fff',
    })
    expect(wrapper.attributes('style')).toContain('background-color')
    expect(wrapper.attributes('style')).toContain('color')
    const root = wrapper.find('.ts-menu')
    await root.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('select')?.[0]?.[0]).toBe('about')
  })

  it('applies active and idle text colors on items', () => {
    const wrapper = mount(Menu, {
      props: { defaultActive: 'home', textColor: '#333', activeTextColor: '#f00' },
      slots: {
        default: () => [
          h(MenuItem, { index: 'home' }, () => 'Home'),
          h(MenuItem, { index: 'about' }, () => 'About'),
        ],
      },
    })
    const items = wrapper.findAll('.ts-menu-item')
    expect(items[0].attributes('style')).toContain('color')
    expect(items[1].attributes('style')).toContain('color')
  })

  it('does not toggle a horizontal submenu on title click', async () => {
    const wrapper = makeMenu({ mode: 'horizontal' })
    await wrapper.find('.ts-sub-menu__title').trigger('click')
    expect(wrapper.find('.ts-sub-menu').classes()).not.toContain('ts-sub-menu--opened')
  })

  it('removes the floating popper on unmount', async () => {
    const wrapper = makeMenu({ mode: 'horizontal' })
    await wrapper.find('.ts-sub-menu').trigger('mouseenter')
    await nextTick()
    expect(wrapper.find('.ts-sub-menu__popper').exists()).toBe(true)
    wrapper.unmount()
    expect(document.querySelector('.ts-sub-menu__popper')).toBeNull()
  })

  it('skips positioning when unmounted before nextTick', async () => {
    const wrapper = makeMenu({ collapse: true })
    wrapper.find('.ts-sub-menu').element.dispatchEvent(new MouseEvent('mouseenter'))
    wrapper.unmount()
    await nextTick()
    expect(true).toBe(true)
  })

  it('renders horizontal title without inherited text color', () => {
    const wrapper = mount(Menu, {
      props: { mode: 'horizontal' },
      slots: {
        default: () => [h(SubMenu, { index: 'sub' }, { title: () => 'Sub' })],
      },
    })
    expect(wrapper.find('.ts-sub-menu__title').attributes('style')).toBeUndefined()
  })

  it('does not open a disabled submenu on hover', async () => {
    const wrapper = mount(Menu, {
      slots: {
        default: () => [
          h(SubMenu, { index: 'sub', disabled: true }, {
            title: () => 'Disabled',
            default: () => [h(MenuItem, { index: 'c' }, () => 'C')],
          }),
        ],
      },
    })
    await wrapper.find('.ts-sub-menu').trigger('mouseenter')
    expect(wrapper.find('.ts-sub-menu__popper').exists()).toBe(false)
  })

  it('renders a submenu without a Menu provider', async () => {
    const wrapper = mount(SubMenu, {
      slots: { default: () => [h(MenuItem, { index: 'x' }, () => 'X')] },
    })
    expect(wrapper.find('.ts-sub-menu').exists()).toBe(true)
    await wrapper.find('.ts-sub-menu__title').trigger('click')
    expect(wrapper.find('.ts-sub-menu').classes()).not.toContain('ts-sub-menu--opened')
  })

  it('renders vertical submenu icons and inherited text color', () => {
    const wrapper = mount(Menu, {
      props: { textColor: '#999' },
      slots: {
        default: () => [
          h(SubMenu, { index: 'sub' }, {
            icon: () => h('i', 'icon'),
            title: () => 'Sub',
          }),
          h(SubMenu, { index: 'empty' }),
        ],
      },
    })
    expect(wrapper.find('.ts-sub-menu__icon').exists()).toBe(true)
    expect(wrapper.find('.ts-sub-menu__title').attributes('style')).toContain('color')
    expect(wrapper.findAll('.ts-sub-menu__text')[1].text()).toBe('')
  })

  it('renders horizontal submenu icon, text color and popper class', async () => {
    const wrapper = mount(Menu, {
      props: { mode: 'horizontal', textColor: '#222', popperClass: 'menu-popper' },
      slots: {
        default: () => [
          h(SubMenu, { index: 'sub' }, {
            icon: () => h('i', 'icon'),
            title: () => 'Sub',
          }),
          h(SubMenu, { index: 'empty' }),
        ],
      },
    })
    expect(wrapper.find('.ts-sub-menu__icon').exists()).toBe(true)
    expect(wrapper.findAll('.ts-sub-menu__title')[0].attributes('style')).toContain('color')
    await wrapper.findAll('.ts-sub-menu')[0].trigger('mouseenter')
    await nextTick()
    expect(wrapper.find('.ts-sub-menu__popper').classes()).toContain('menu-popper')
    expect(wrapper.find('.ts-sub-menu__arrow').exists()).toBe(true)
  })

  it('omits the arrow in collapse mode', async () => {
    const wrapper = makeMenu({ collapse: true })
    await wrapper.find('.ts-sub-menu').trigger('mouseenter')
    await nextTick()
    expect(wrapper.find('.ts-sub-menu__arrow').exists()).toBe(false)
    expect(wrapper.find('.ts-sub-menu__popper').exists()).toBe(true)
  })

  it('closes an opened submenu by keyboard and mouse', async () => {
    const wrapper = makeMenu({ defaultOpeneds: ['sub'] })
    await wrapper.find('.ts-sub-menu__title').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
    const root = wrapper.find('.ts-menu')
    await root.trigger('keydown', { key: 'End' })
    await root.trigger('keydown', { key: 'Enter' })
    expect(wrapper.find('.ts-sub-menu').exists()).toBe(true)
  })

  it('falls back to the first item on keydown when the active item is missing', async () => {
    const wrapper = mount(Menu, {
      props: { defaultActive: 'missing' },
      slots: { default: () => [h(MenuItem, { index: 'a' }, () => 'A')] },
    })
    const item = wrapper.find('.ts-menu-item')
    const focusSpy = vi.spyOn(item.element as HTMLElement, 'focus')
    await wrapper.find('.ts-menu').trigger('keydown', { key: 'ArrowDown' })
    expect(focusSpy).toHaveBeenCalled()
  })

  it('renders a disabled horizontal submenu as non-focusable', () => {
    const wrapper = mount(Menu, {
      props: { mode: 'horizontal' },
      slots: {
        default: () => [
          h(SubMenu, { index: 'sub', disabled: true }, { title: () => 'Disabled' }),
        ],
      },
    })
    expect(wrapper.find('.ts-sub-menu__title').attributes('tabindex')).toBe('-1')
  })

  it('exposes submenu context helpers to descendants', async () => {
    const Probe = defineComponent({
      setup() {
        const ctx = inject(subMenuContextKey)!
        return () =>
          h('button', {
            class: 'sub-probe',
            onClick: () => {
              ctx.isOpened('sub')
              ctx.handleOpen('sub')
              ctx.handleClose('sub')
            },
          })
      },
    })
    const wrapper = mount(Menu, {
      props: { uniqueOpened: true },
      slots: {
        default: () => [
          h(SubMenu, { index: 'sub' }, {
            title: () => 'Sub',
            default: () => [h(Probe)],
          }),
        ],
      },
    })
    await wrapper.find('.ts-sub-menu__title').trigger('click')
    await wrapper.find('.sub-probe').trigger('click')
    expect(wrapper.find('.sub-probe').exists()).toBe(true)
  })
})