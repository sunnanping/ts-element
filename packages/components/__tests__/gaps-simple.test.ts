import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick, createApp, defineComponent } from 'vue'
import { Alert } from '../src/alert/Alert'
import { Avatar } from '../src/avatar/Avatar'
import { Badge } from '../src/badge/Badge'
import { Breadcrumb, BreadcrumbItem, installBreadcrumb } from '../src/breadcrumb/Breadcrumb'
import { Button } from '../src/button/Button'
import { Card } from '../src/card/Card'
import { Calendar } from '../src/calendar/Calendar'
import { Color } from '../src/color/Color'

afterEach(() => {
  delete (window as unknown as Record<string, unknown>).__vue_app__
  vi.restoreAllMocks()
})

describe('Alert gaps', () => {
  it('renders title and description slots together', () => {
    const wrapper = mount(Alert, {
      props: { title: 't' },
      slots: { title: () => h('b', 'slot-title'), default: () => 'body' },
    })
    expect(wrapper.find('.ts-alert__content').exists()).toBe(true)
    expect(wrapper.find('.ts-alert__description').text()).toBe('body')
    expect(wrapper.text()).toContain('slot-title')
  })

  it('renders description without a title', () => {
    const wrapper = mount(Alert, { props: { description: 'desc', closable: false } })
    expect(wrapper.find('.ts-alert__content').exists()).toBe(false)
    expect(wrapper.find('.ts-alert__description').text()).toBe('desc')
    expect(wrapper.find('.ts-alert__close').exists()).toBe(false)
  })

  it('closes and emits, using custom close text', async () => {
    const wrapper = mount(Alert, { props: { title: 'x', closeText: '关' } })
    expect(wrapper.find('.ts-alert__close').text()).toBe('关')
    await wrapper.find('.ts-alert__close').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
    expect(wrapper.find('.ts-alert').exists()).toBe(false)
  })
})

describe('Avatar gaps', () => {
  it('falls back when the image fails to load', async () => {
    const wrapper = mount(Avatar, { props: { src: '/x.png' } })
    await wrapper.find('img').trigger('error')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('.ts-avatar__text').exists()).toBe(true)
  })

  it('falls back to 32px for unknown size names', () => {
    const wrapper = mount(Avatar, { props: { size: 'huge' as never } })
    expect(wrapper.attributes('style')).toContain('width: 32px')
  })
})

describe('Badge gaps', () => {
  it('renders string values verbatim', () => {
    const wrapper = mount(Badge, { props: { value: 'new' } })
    expect(wrapper.find('.ts-badge__badge').text()).toBe('new')
  })

  it('supports zero with showZero and dot mode', () => {
    expect(mount(Badge, { props: { value: 0 } }).find('.ts-badge__badge').exists()).toBe(false)
    expect(mount(Badge, { props: { value: 0, showZero: true } }).find('.ts-badge__badge').exists()).toBe(true)
    expect(mount(Badge, { props: { isDot: true } }).find('.ts-badge__badge').exists()).toBe(true)
  })
})

describe('Breadcrumb gaps', () => {
  it('uses the default separator when there is no provider', () => {
    const wrapper = mount(BreadcrumbItem)
    expect(wrapper.find('.ts-breadcrumb__separator').text()).toBe('/')
  })

  it('renders href, string and object links', () => {
    expect(mount(BreadcrumbItem, { props: { href: '/a' } }).find('a').attributes('href')).toBe('/a')
    expect(mount(BreadcrumbItem, { props: { to: '/b' } }).find('a').attributes('href')).toBe('/b')
    expect(mount(BreadcrumbItem, { props: { to: { name: 'c' } } }).find('a').exists()).toBe(true)
    expect(mount(BreadcrumbItem).find('span.ts-breadcrumb__inner').exists()).toBe(true)
  })

  it('pushes object routes through the global router', async () => {
    const push = vi.fn()
    ;(window as unknown as Record<string, unknown>).__vue_app__ = {
      config: { globalProperties: { $router: { push } } },
    }
    const wrapper = mount(BreadcrumbItem, { props: { to: { name: 'detail' } } })
    const event = new MouseEvent('click', { cancelable: true })
    wrapper.find('a').element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(push).toHaveBeenCalledWith({ name: 'detail' })
  })

  it('does nothing for object routes without a router', async () => {
    const wrapper = mount(BreadcrumbItem, { props: { to: { name: 'detail' } } })
    const event = new MouseEvent('click', { cancelable: true })
    wrapper.find('a').element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('renders a provider separator', () => {
    const wrapper = mount(Breadcrumb, {
      props: { separator: '>' },
      slots: { default: () => h(BreadcrumbItem, null, () => 'a') },
    })
    expect(wrapper.find('.ts-breadcrumb__separator').text()).toBe('>')
  })

  it('installs on an app', () => {
    const app = createApp(defineComponent({ render: () => null }))
    installBreadcrumb(app)
    expect(app._context.components.TsBreadcrumb).toBeTruthy()
    expect(app._context.components.TsBreadcrumbItem).toBeTruthy()
  })
})

describe('Button gaps', () => {
  it('renders an icon when provided', () => {
    const wrapper = mount(Button, { props: { icon: 'my-icon' } })
    expect(wrapper.find('.my-icon').exists()).toBe(true)
  })

  it('does not emit for disabled or loading buttons', async () => {
    for (const props of [{ disabled: true }, { loading: true }]) {
      const wrapper = mount(Button, { props })
      await wrapper.trigger('click')
      expect(wrapper.emitted('click')).toBeFalsy()
    }
  })

  it('emits click when enabled', async () => {
    const wrapper = mount(Button)
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })
})

describe('Card gaps', () => {
  it('applies hover shadow classes', async () => {
    const wrapper = mount(Card, { props: { shadow: 'hover' } })
    expect(wrapper.classes()).not.toContain('ts-card--shadow-hover')
    await wrapper.trigger('mouseenter')
    expect(wrapper.classes()).toContain('ts-card--shadow-hover')
    await wrapper.trigger('mouseleave')
    expect(wrapper.classes()).not.toContain('ts-card--shadow-hover')
  })

  it('renders header and footer slots', () => {
    const wrapper = mount(Card, {
      slots: { header: () => 'H', footer: () => 'F', default: () => 'B' },
    })
    expect(wrapper.find('.ts-card__header').text()).toBe('H')
    expect(wrapper.find('.ts-card__footer').text()).toBe('F')
    expect(wrapper.find('.ts-card__body-content').text()).toBe('B')
  })
})

describe('Calendar gaps', () => {
  it('ignores a falsy model value change', async () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2024-05' } })
    await wrapper.setProps({ modelValue: '' })
    expect(wrapper.find('.ts-calendar__title').text()).toBe('2024-05')
  })

  it('selects dates from other months and switches the view', async () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2024-05' } })
    // first cell belongs to the previous month
    await wrapper.findAll('.ts-calendar__cell')[0].trigger('click')
    expect(wrapper.emitted('select')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['2024-04'])
  })

  it('does not switch the view when selecting a current-month date', async () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2024-05' } })
    const cell = wrapper.findAll('.ts-calendar__cell')[10]
    await cell.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('respects disabledDate and renders range highlights', () => {
    const wrapper = mount(Calendar, {
      props: { modelValue: '2024-05', disabledDate: () => true, range: ['2024-05-10', '2024-05-12'] },
    })
    expect(wrapper.findAll('.is-disabled')).toHaveLength(42)
    expect(wrapper.findAll('.is-in-range').length).toBeGreaterThan(0)
  })

  it('navigates months', async () => {
    const wrapper = mount(Calendar, { props: { modelValue: '2024-05' } })
    await wrapper.findAll('.ts-calendar__nav-btn')[0].trigger('click')
    expect(wrapper.find('.ts-calendar__title').text()).toBe('2024-04')
    await wrapper.findAll('.ts-calendar__nav-btn')[1].trigger('click')
    expect(wrapper.find('.ts-calendar__title').text()).toBe('2024-05')
  })

  it('falls back to the current month for empty input', () => {
    const wrapper = mount(Calendar, { props: { modelValue: '' } })
    expect(wrapper.find('.ts-calendar__title').text()).toBeTruthy()
  })
})

describe('Color gaps', () => {
  it('formats labels in rgb / hsl / hex', () => {
    const rgb = mount(Color, { props: { color: '#ff0000', showLabel: true, colorFormat: 'rgb' } })
    expect(rgb.find('.ts-color__label').text()).toBe('rgb(255, 0, 0)')

    const hsl = mount(Color, { props: { color: '#ff0000', showLabel: true, colorFormat: 'hsl' } })
    expect(hsl.find('.ts-color__label').text()).toBe('hsl(0, 100%, 50%)')

    const hex = mount(Color, { props: { color: '#ff0000', showLabel: true } })
    expect(hex.find('.ts-color__label').text()).toBe('#ff0000')
  })

  it('returns the raw value for invalid colors', () => {
    const wrapper = mount(Color, { props: { color: 'nope', showLabel: true } })
    expect(wrapper.find('.ts-color__label').text()).toBe('nope')
  })

  it('supports border and rounded toggles', () => {
    const wrapper = mount(Color, { props: { showBorder: false, rounded: true } })
    expect(wrapper.classes()).toContain('ts-color--rounded')
    const block = wrapper.find('.ts-color > div')
    expect(block.attributes('style')).toContain('border-radius: 50%')
  })

  it('emits click', async () => {
    const wrapper = mount(Color)
    await wrapper.find('.ts-color > div').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })
})

describe('Calendar default factory', () => {
  it('falls back to the current month', () => {
    expect(mount(Calendar).exists()).toBe(true)
  })
})