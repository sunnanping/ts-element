import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick, createApp, defineComponent } from 'vue'
import { Tooltip, installTooltip } from '../src/tooltip/Tooltip'
import { Popconfirm, installPopconfirm } from '../src/popconfirm/Popconfirm'
import { Popover, installPopover } from '../src/popover/Popover'

const utilState = vi.hoisted(() => ({ placement: 'top', shouldThrow: false }))
const cleanupSpy = vi.hoisted(() => vi.fn())
const autoUpdateSpy = vi.hoisted(() => vi.fn(() => cleanupSpy))

vi.mock('@ts-element-ui/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@ts-element-ui/utils')>()
  return {
    ...actual,
    computePosition: () => {
      if (utilState.shouldThrow) throw new Error('position failed')
      return { top: 12, left: 24, placement: utilState.placement }
    },
    createAutoUpdate: autoUpdateSpy,
  }
})

const flush = () => new Promise((r) => setTimeout(r, 5))

afterEach(() => {
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.clearAllMocks()
  utilState.placement = 'top'
  utilState.shouldThrow = false
})

describe('Tooltip coverage gaps', () => {
  it('positions the popper with every arrow alignment and auto-updates', async () => {
    utilState.placement = 'top-start'
    const wrapper = mount(Tooltip, {
      props: { content: 'tip', hideAfter: 0 },
      slots: { default: () => h('button', 'trigger') },
    })

    await wrapper.find('button').trigger('mouseenter')
    await flush()
    await nextTick()
    expect(wrapper.find('.ts-tooltip').exists()).toBe(true)
    expect(wrapper.find('.ts-tooltip').classes()).toContain('ts-tooltip--top-start')
    expect(wrapper.find('.ts-tooltip__arrow').attributes('style')).toContain('left: 8px')

    // show again while visible -> cleanup of the previous auto update
    utilState.placement = 'top-end'
    await wrapper.find('button').trigger('mouseenter')
    await flush()
    expect(cleanupSpy).toHaveBeenCalled()
    expect(wrapper.find('.ts-tooltip').classes()).toContain('ts-tooltip--top-end')
    expect(wrapper.find('.ts-tooltip__arrow').attributes('style')).toContain('calc(100% - 8px)')

    utilState.placement = 'top'
    await wrapper.find('button').trigger('mouseenter')
    await flush()
    expect(wrapper.find('.ts-tooltip__arrow').attributes('style')).toContain('translateX(-50%)')

    // horizontal placement skips arrow alignment
    utilState.placement = 'left'
    await wrapper.find('button').trigger('mouseenter')
    await flush()
    expect(wrapper.find('.ts-tooltip').classes()).toContain('ts-tooltip--left')

    await wrapper.find('.ts-tooltip').trigger('mouseenter')
    await wrapper.find('.ts-tooltip').trigger('mouseleave')
    await flush()
    await nextTick()
    expect(wrapper.find('.ts-tooltip').exists()).toBe(false)
    wrapper.unmount()
  })

  it('clears pending show timers when hiding immediately', async () => {
    const wrapper = mount(Tooltip, {
      props: { content: 'tip', hideAfter: 0 },
      slots: { default: () => h('button', 'trigger') },
    })
    await wrapper.find('button').trigger('mouseenter')
    await wrapper.find('button').trigger('mouseleave')
    await flush()
    await nextTick()
    expect(wrapper.find('.ts-tooltip').exists()).toBe(false)
    wrapper.unmount()
  })

  it('supports focus trigger and blur hiding', async () => {
    const wrapper = mount(Tooltip, {
      props: { content: 'focus', trigger: 'focus', hideAfter: 0 },
      slots: { default: () => h('input') },
    })
    await wrapper.find('input').trigger('focus')
    await flush()
    await nextTick()
    expect(wrapper.find('.ts-tooltip').exists()).toBe(true)
    await wrapper.find('input').trigger('blur')
    await flush()
    await nextTick()
    expect(wrapper.find('.ts-tooltip').exists()).toBe(false)
    wrapper.unmount()
  })

  it('keeps the popper when enterable is false', async () => {
    const wrapper = mount(Tooltip, {
      props: { content: 'tip', visible: true, enterable: false, hideAfter: 0 },
      slots: { default: () => h('button', 'trigger') },
    })
    await wrapper.find('.ts-tooltip').trigger('mouseenter')
    await wrapper.find('.ts-tooltip').trigger('mouseleave')
    await flush()
    expect(wrapper.find('.ts-tooltip').exists()).toBe(true)
    wrapper.unmount()
  })

  it('renders array triggers, no arrow, slot content and a missing trigger slot', async () => {
    const withSlot = mount(Tooltip, {
      props: { content: null as never, trigger: ['click', 'hover'], visible: true, showArrow: false },
      slots: { default: () => h('button', 'trigger'), content: () => h('span', 'slot-content') },
    })
    expect(withSlot.find('.ts-tooltip__arrow').exists()).toBe(false)
    expect(withSlot.text()).toContain('slot-content')
    await withSlot.find('button').trigger('click')
    expect(withSlot.find('.ts-tooltip').exists()).toBe(true)
    withSlot.unmount()

    const vnodeContent = mount(Tooltip, {
      props: { content: h('b', 'vnode-content'), visible: true },
      slots: { default: () => h('button', 'trigger') },
    })
    expect(vnodeContent.text()).toContain('vnode-content')
    vnodeContent.unmount()

    const noTrigger = mount(Tooltip, { props: { content: 'only', visible: true } })
    expect(noTrigger.find('button').exists()).toBe(false)
    expect(noTrigger.find('.ts-tooltip').exists()).toBe(true)
    noTrigger.unmount()
  })

  it('clears timers on unmount', async () => {
    const wrapper = mount(Tooltip, {
      props: { content: 'tip', showAfter: 50, hideAfter: 50 },
      slots: { default: () => h('button', 'trigger') },
    })
    await wrapper.find('button').trigger('mouseenter')
    wrapper.unmount()
    await flush()
  })
})

describe('Popconfirm coverage gaps', () => {
  it('positions on hover, emits lifecycle events and unmounts cleanly', async () => {
    vi.useFakeTimers()
    utilState.placement = 'bottom-start'
    const wrapper = mount(Popconfirm, {
      props: { trigger: 'hover', icon: 'my-icon' },
      slots: { default: () => h('button', 'trigger'), title: () => 'slot-title' },
    })
    await wrapper.find('button').trigger('mouseenter')
    await nextTick()
    // second enter now has rendered refs, so positioning runs
    await wrapper.find('button').trigger('mouseenter')
    await nextTick()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(true)
    expect(wrapper.find('.ts-popconfirm').classes()).toContain('ts-popconfirm--bottom-start')
    expect(wrapper.find('.ts-popconfirm__icon').classes()).toContain('my-icon')
    expect(wrapper.find('.ts-popconfirm__title').text()).toBe('slot-title')

    // leaving schedules a hide, entering again clears it
    await wrapper.find('button').trigger('mouseleave')
    await wrapper.find('button').trigger('mouseenter')
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(true)

    await wrapper.find('button').trigger('mouseleave')
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(false)
    wrapper.unmount()
    vi.useRealTimers()
  })

  it('handles click outside, disabled state and no decorative parts', async () => {
    const wrapper = mount(Popconfirm, { slots: { default: () => h('button', 'trigger') } })
    await wrapper.find('button').trigger('click')
    await nextTick()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(true)
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-popconfirm').exists()).toBe(false)
    wrapper.unmount()

    const disabled = mount(Popconfirm, {
      props: { disabled: true, hideIcon: true, showArrow: false },
      slots: { default: () => h('button', 'trigger') },
    })
    await disabled.find('button').trigger('click')
    await nextTick()
    expect(disabled.find('.ts-popconfirm').exists()).toBe(false)
    disabled.unmount()

    // confirm / cancel both close and emit
    const confirm = mount(Popconfirm, { slots: { default: () => h('button', 'trigger') } })
    await confirm.find('button').trigger('click')
    await nextTick()
    expect(confirm.find('.ts-popconfirm__icon').exists()).toBe(true)
    expect(confirm.find('.ts-popconfirm__arrow').exists()).toBe(true)
    await confirm.find('.ts-popconfirm__btn--confirm').trigger('click')
    expect(confirm.emitted('confirm')).toBeTruthy()
    await confirm.find('button').trigger('click')
    await nextTick()
    await confirm.find('.ts-popconfirm__btn--cancel').trigger('click')
    expect(confirm.emitted('cancel')).toBeTruthy()
    confirm.unmount()
  })

  it('renders without a trigger slot and supports focus trigger', async () => {
    const noTrigger = mount(Popconfirm, { props: { trigger: 'focus' } })
    expect(noTrigger.find('.ts-popconfirm').exists()).toBe(false)
    noTrigger.unmount()

    const focus = mount(Popconfirm, {
      props: { trigger: 'focus' },
      slots: { default: () => h('button', 'trigger') },
    })
    await focus.find('button').trigger('focus')
    await nextTick()
    expect(focus.find('.ts-popconfirm').exists()).toBe(true)
    await focus.find('button').trigger('blur')
    await nextTick()
    expect(focus.find('.ts-popconfirm').exists()).toBe(false)
    focus.unmount()
  })
})

describe('Popover coverage gaps', () => {
  it('positions with auto update, repositions and cleans up on hide', async () => {
    utilState.placement = 'bottom-start'
    const wrapper = mount(Popover, {
      props: { trigger: 'hover', hideAfter: 0, title: 'T' },
      slots: { default: () => h('button', 'trigger') },
    })
    await wrapper.find('button').trigger('mouseenter')
    await flush()
    await nextTick()
    expect(wrapper.find('.ts-popover').exists()).toBe(true)
    expect(wrapper.find('.ts-popover').classes()).toContain('ts-popover--bottom-start')

    utilState.placement = 'right'
    await wrapper.find('button').trigger('mouseenter')
    await flush()
    expect(cleanupSpy).toHaveBeenCalled()
    expect(wrapper.find('.ts-popover').classes()).toContain('ts-popover--right')

    // leaving clears the pending show timer and hides through the timeout
    await wrapper.find('button').trigger('mouseleave')
    await wrapper.find('button').trigger('mouseenter')
    await flush()
    expect(wrapper.find('.ts-popover').exists()).toBe(true)
    await wrapper.find('button').trigger('mouseleave')
    await flush()
    await nextTick()
    expect(wrapper.find('.ts-popover').exists()).toBe(false)
    wrapper.unmount()
  })

  it('supports click arrays, outside clicks and disabled state', async () => {
    const wrapper = mount(Popover, {
      props: { trigger: ['click', 'hover'], content: 'c' },
      slots: { default: () => h('button', 'trigger') },
    })
    await wrapper.find('button').trigger('click')
    await flush()
    await nextTick()
    expect(wrapper.find('.ts-popover').exists()).toBe(true)
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.ts-popover').exists()).toBe(false)
    wrapper.unmount()

    const disabled = mount(Popover, {
      props: { disabled: true, content: 'c' },
      slots: { default: () => h('button', 'trigger') },
    })
    await disabled.find('button').trigger('click')
    await nextTick()
    expect(disabled.find('.ts-popover').exists()).toBe(false)
    disabled.unmount()

    // hide before any positioning -> no auto update to clean up
    const quick = mount(Popover, {
      props: { content: 'c', hideAfter: 0 },
      slots: { default: () => h('button', 'trigger') },
    })
    await quick.find('button').trigger('click')
    await quick.find('button').trigger('click')
    await flush()
    expect(quick.find('.ts-popover').exists()).toBe(false)
    quick.unmount()
  })

  it('renders every content/title/width variant', async () => {
    const titleSlot = mount(Popover, {
      props: { visible: true },
      slots: {
        default: () => h('button', 'trigger'),
        title: () => 'slot-title',
        content: () => h('span', 'slot-body'),
      },
    })
    expect(titleSlot.find('.ts-popover__title').text()).toBe('slot-title')
    expect(titleSlot.find('.ts-popover__body').text()).toBe('slot-body')
    titleSlot.unmount()

    const defaultBody = mount(Popover, {
      props: { visible: true },
      slots: { default: () => h('span', 'default-body') },
    })
    expect(defaultBody.find('.ts-popover__body').text()).toBe('default-body')
    defaultBody.unmount()

    const widthNumber = mount(Popover, {
      props: { visible: true, width: 240, popperClass: 'p', title: 't', content: 'c' },
      slots: { default: () => h('button', 'trigger') },
    })
    expect(widthNumber.find('.ts-popover').attributes('style')).toContain('width: 240px')
    expect(widthNumber.find('.ts-popover').classes()).toContain('p')
    widthNumber.unmount()

    const widthString = mount(Popover, {
      props: { visible: true, width: '50%', showArrow: false, enterable: false, content: 'c' },
      slots: { default: () => h('button', 'trigger') },
    })
    expect(widthString.find('.ts-popover').attributes('style')).toContain('width: 50%')
    expect(widthString.find('.ts-popover__arrow').exists()).toBe(false)
    await widthString.find('.ts-popover').trigger('mouseleave')
    expect(widthString.find('.ts-popover').exists()).toBe(true)
    widthString.unmount()

    const noTrigger = mount(Popover, { props: { visible: true, content: 'c' } })
    expect(noTrigger.find('button').exists()).toBe(false)
    expect(noTrigger.find('.ts-popover').exists()).toBe(true)
    noTrigger.unmount()

    const hidden = mount(Popover, { props: { content: 'c' } })
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(hidden.find('.ts-popover').exists()).toBe(false)
    hidden.unmount()

    const empty = mount(Popover, { props: { visible: true } })
    expect(empty.find('.ts-popover__body').exists()).toBe(false)
    empty.unmount()
  })
})

describe('overlay defensive paths', () => {
  it('installs every overlay component on an app', () => {
    const app = createApp(defineComponent({ render: () => null }))
    installTooltip(app)
    installPopconfirm(app)
    installPopover(app)
    expect(app._context.components.TsTooltip).toBeTruthy()
    expect(app._context.components.TsPopconfirm).toBeTruthy()
    expect(app._context.components.TsPopover).toBeTruthy()
  })

  it('swallows positioning errors', async () => {
    utilState.shouldThrow = true
    const tip = mount(Tooltip, {
      props: { content: 'x', hideAfter: 0 },
      slots: { default: () => h('button') },
    })
    await tip.find('button').trigger('mouseenter')
    await flush()
    await nextTick()
    expect(tip.find('.ts-tooltip').exists()).toBe(true)
    tip.unmount()

    const confirm = mount(Popconfirm, {
      props: { trigger: 'hover' },
      slots: { default: () => h('button') },
    })
    await confirm.find('button').trigger('mouseenter')
    await nextTick()
    await confirm.find('button').trigger('mouseenter')
    await nextTick()
    expect(confirm.find('.ts-popconfirm').exists()).toBe(true)
    confirm.unmount()

    const pop = mount(Popover, {
      props: { trigger: 'hover', hideAfter: 0 },
      slots: { default: () => h('button') },
    })
    await pop.find('button').trigger('mouseenter')
    await flush()
    await nextTick()
    expect(pop.find('.ts-popover').exists()).toBe(true)
    pop.unmount()
  })

  it('clears pending timers when unmounting mid-interaction', async () => {
    const tip = mount(Tooltip, {
      props: { content: 'x', showAfter: 100, hideAfter: 100 },
      slots: { default: () => h('button') },
    })
    await tip.find('button').trigger('mouseenter')
    tip.unmount()

    const tip2 = mount(Tooltip, {
      props: { content: 'x', hideAfter: 100 },
      slots: { default: () => h('button') },
    })
    await tip2.find('button').trigger('mouseenter')
    await flush()
    await nextTick()
    await tip2.find('.ts-tooltip').trigger('mouseleave')
    await tip2.find('.ts-tooltip').trigger('mouseenter')
    await tip2.find('button').trigger('mouseleave')
    await tip2.find('button').trigger('mouseenter')
    tip2.unmount()

    const confirm = mount(Popconfirm, {
      props: { trigger: 'hover' },
      slots: { default: () => h('button') },
    })
    await confirm.find('button').trigger('mouseenter')
    confirm.unmount()

    const confirm2 = mount(Popconfirm, {
      props: { trigger: 'hover' },
      slots: { default: () => h('button') },
    })
    await confirm2.find('button').trigger('mouseenter')
    await nextTick()
    await confirm2.find('button').trigger('mouseleave')
    confirm2.unmount()

    const pop = mount(Popover, {
      props: { trigger: 'hover', content: 'c' },
      slots: { default: () => h('button') },
    })
    await pop.find('button').trigger('mouseenter')
    pop.unmount()
    await flush()
  })

  it('handles popper hover, hidden outside clicks and icon toggles', async () => {
    const confirm = mount(Popconfirm, {
      props: { trigger: 'hover' },
      slots: { default: () => h('button') },
    })
    await confirm.find('button').trigger('mouseenter')
    await nextTick()
    await confirm.find('.ts-popconfirm').trigger('mouseleave')
    await confirm.find('.ts-popconfirm').trigger('mouseenter')
    await nextTick()
    confirm.unmount()

    const hidden = mount(Popconfirm, { slots: { default: () => h('button') } })
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(hidden.find('.ts-popconfirm').exists()).toBe(false)
    hidden.unmount()

    const hiddenIcon = mount(Popconfirm, {
      props: { hideIcon: true, showArrow: false },
      slots: { default: () => h('button') },
    })
    await hiddenIcon.find('button').trigger('click')
    await nextTick()
    expect(hiddenIcon.find('.ts-popconfirm__icon').exists()).toBe(false)
    expect(hiddenIcon.find('.ts-popconfirm__arrow').exists()).toBe(false)
    await hiddenIcon.find('.ts-popconfirm').trigger('mouseenter')
    await hiddenIcon.find('.ts-popconfirm').trigger('mouseleave')
    hiddenIcon.unmount()

    const colored = mount(Popconfirm, {
      props: { trigger: 'hover', iconColor: '#fff' },
      slots: { default: () => h('button') },
    })
    await colored.find('button').trigger('mouseenter')
    await nextTick()
    await colored.find('button').trigger('mouseenter')
    await nextTick()
    expect(colored.find('.ts-popconfirm__icon').attributes('style')).toContain('color')
    colored.unmount()
    await flush()
  })

  it('supports focus triggers and unmount cleanup for popover', async () => {
    const pop = mount(Popover, {
      props: { trigger: 'focus', hideAfter: 0 },
      slots: { default: () => h('button') },
    })
    await pop.find('button').trigger('focus')
    await flush()
    await nextTick()
    expect(pop.find('.ts-popover').exists()).toBe(true)
    await pop.find('.ts-popover').trigger('mouseenter')
    await pop.find('.ts-popover').trigger('mouseleave')
    await pop.find('.ts-popover').trigger('mouseenter')
    await pop.find('button').trigger('blur')
    await flush()
    await nextTick()
    pop.unmount()

    const pending = mount(Popover, {
      props: { content: 'c', trigger: 'hover' },
      slots: { default: () => h('button') },
    })
    await pending.find('button').trigger('mouseenter')
    pending.unmount()
    await flush()
  })

  it('ignores hover on a disabled tooltip', async () => {
    const wrapper = mount(Tooltip, {
      props: { content: 'x', disabled: true },
      slots: { default: () => h('button') },
    })
    await wrapper.find('button').trigger('mouseenter')
    await flush()
    expect(wrapper.find('.ts-tooltip').exists()).toBe(false)
    wrapper.unmount()
  })
})