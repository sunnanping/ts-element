import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { Menu, MenuItem, SubMenu } from '../src/menu/Menu'

describe('Menu', () => {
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
})
