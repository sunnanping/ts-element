import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick, createApp, defineComponent } from 'vue'
import { Dialog, installDialog } from '../src/dialog/Dialog'
import { Drawer, installDrawer } from '../src/drawer/Drawer'

afterEach(() => {
  document.body.innerHTML = ''
  document.body.style.overflow = ''
  document.body.style.paddingRight = ''
  document.body.style.cursor = ''
  document.body.style.userSelect = ''
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

function stubRaf() {
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { cb(0); return 1 })
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
}

describe('Dialog coverage gaps', () => {
  it('opens, traps focus, handles escape, beforeClose and model changes', async () => {
    vi.useFakeTimers()
    const beforeClose = vi.fn((done: () => void) => { done() })
    const wrapper = mount(Dialog, {
      props: { modelValue: false, title: 'Title', beforeClose },
      slots: {
        default: () => h('button', { class: 'inner' }, 'x'),
        footer: () => h('span', { class: 'foot' }, 'F'),
      },
      attachTo: document.body,
    })
    expect(wrapper.find('.ts-dialog').exists()).toBe(true)

    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(wrapper.emitted('open')).toBeTruthy()
    expect(document.body.style.overflow).toBe('hidden')
    expect(wrapper.find('.ts-dialog__footer').text()).toBe('F')

    const dialog = wrapper.find('.ts-dialog').element
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))

    const closeBtn = wrapper.find('.ts-dialog__close').element as HTMLElement
    closeBtn.focus()
    const shiftTab = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, cancelable: true })
    dialog.dispatchEvent(shiftTab)
    expect(shiftTab.defaultPrevented).toBe(true)
    const tab = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true })
    dialog.dispatchEvent(tab)
    expect(tab.defaultPrevented).toBe(true)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('close')).toBeTruthy()
    vi.advanceTimersByTime(350)
    await nextTick()
    expect(wrapper.emitted('closed')).toBeTruthy()

    await wrapper.setProps({ modelValue: false })
    await nextTick()
    expect(document.body.style.overflow).toBe('')
    wrapper.unmount()
  })

  it('skips focus trapping when there is nothing focusable', async () => {
    const wrapper = mount(Dialog, {
      props: { modelValue: true, showClose: false },
      attachTo: document.body,
    })
    await nextTick()
    const dialog = wrapper.find('.ts-dialog').element
    const tab = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true })
    dialog.dispatchEvent(tab)
    expect(tab.defaultPrevented).toBe(false)
    wrapper.unmount()
  })

  it('computes every width variant', () => {
    const cases: [Record<string, unknown>, string][] = [
      [{ width: 300 }, '300px'],
      [{ width: '40%' }, '40%'],
      [{ size: 'small' }, '30%'],
      [{ size: 'unknown' }, '50%'],
      [{ fullscreen: true }, '100%'],
    ]
    for (const [props, width] of cases) {
      const wrapper = mount(Dialog, { props: { modelValue: true, ...props } })
      expect(wrapper.find('.ts-dialog').attributes('style')).toContain(`width: ${width}`)
      wrapper.unmount()
    }
  })

  it('renders title slot without modal or close button', () => {
    const wrapper = mount(Dialog, {
      props: { modelValue: true, modal: false, showClose: false, title: '' },
      slots: { title: () => 'SlotTitle', footer: () => h('span', { class: 'foot' }, 'F') },
    })
    expect(wrapper.find('.ts-modal').exists()).toBe(false)
    expect(wrapper.find('.ts-dialog__close').exists()).toBe(false)
    expect(wrapper.find('.ts-dialog__title').text()).toBe('SlotTitle')
    expect(wrapper.find('.ts-dialog__footer').exists()).toBe(true)
    wrapper.unmount()
  })

  it('respects closeOnClickModal', async () => {
    const noClose = mount(Dialog, { props: { modelValue: true, closeOnClickModal: false } })
    await noClose.find('.ts-modal').trigger('click')
    expect(noClose.emitted('close')).toBeFalsy()
    noClose.unmount()

    const yes = mount(Dialog, { props: { modelValue: true } })
    await yes.find('.ts-modal').trigger('click')
    expect(yes.emitted('close')).toBeTruthy()
    yes.unmount()
  })

  it('ignores escape and leaves scroll alone when disabled', async () => {
    const wrapper = mount(Dialog, {
      props: { modelValue: false, closeOnPressEscape: false, lockScroll: false },
    })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(document.body.style.overflow).toBe('')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('close')).toBeFalsy()
    wrapper.unmount()
  })

  it('guards against closing twice', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Dialog, { props: { modelValue: true }, attachTo: document.body })
    const btn = wrapper.find('.ts-dialog__close').element
    btn.dispatchEvent(new MouseEvent('click'))
    btn.dispatchEvent(new MouseEvent('click'))
    expect(wrapper.emitted('close')).toHaveLength(1)
    vi.advanceTimersByTime(350)
    await nextTick()
    wrapper.unmount()
  })

  it('supports async beforeClose and a beforeClose that never closes', async () => {
    vi.useFakeTimers()
    const asyncBeforeClose = vi.fn(() => Promise.resolve())
    const asyncDialog = mount(Dialog, {
      props: { modelValue: true, beforeClose: asyncBeforeClose },
      attachTo: document.body,
    })
    asyncDialog.find('.ts-dialog__close').element.dispatchEvent(new MouseEvent('click'))
    await Promise.resolve()
    await Promise.resolve()
    await nextTick()
    expect(asyncDialog.emitted('close')).toBeTruthy()
    vi.advanceTimersByTime(350)
    await nextTick()
    asyncDialog.unmount()

    const noopBeforeClose = vi.fn(() => undefined)
    const noopDialog = mount(Dialog, {
      props: { modelValue: true, beforeClose: noopBeforeClose },
      attachTo: document.body,
    })
    noopDialog.find('.ts-dialog__close').element.dispatchEvent(new MouseEvent('click'))
    expect(noopDialog.emitted('close')).toBeFalsy()
    noopDialog.unmount()
  })

  it('destroys and restores content', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Dialog, { props: { modelValue: false, destroyOnClose: true } })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    await wrapper.find('.ts-dialog__close').trigger('click')
    vi.advanceTimersByTime(350)
    await nextTick()
    expect(wrapper.find('.ts-dialog').exists()).toBe(false)

    await wrapper.setProps({ modelValue: false })
    await nextTick()
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(wrapper.find('.ts-dialog').exists()).toBe(true)
    wrapper.unmount()
  })
})

describe('Drawer coverage gaps', () => {
  it('opens on mount, traps focus and closes', async () => {
    vi.useFakeTimers()
    stubRaf()
    const wrapper = mount(Drawer, {
      props: { modelValue: true, title: 'T' },
      slots: {
        default: () => h('button', { class: 'inner' }, 'x'),
        footer: () => h('span', { class: 'foot' }, 'F'),
      },
      attachTo: document.body,
    })
    await nextTick()
    expect(wrapper.find('.ts-drawer').exists()).toBe(true)
    expect(wrapper.find('.ts-drawer').attributes('style')).toContain('translateX(0)')
    expect(wrapper.find('.ts-drawer__footer').text()).toBe('F')

    const drawer = wrapper.find('.ts-drawer').element
    drawer.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))
    const closeBtn = wrapper.find('.ts-drawer__close').element as HTMLElement
    closeBtn.focus()
    const shiftTab = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, cancelable: true })
    drawer.dispatchEvent(shiftTab)
    expect(shiftTab.defaultPrevented).toBe(true)
    const tab = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true })
    drawer.dispatchEvent(tab)
    expect(tab.defaultPrevented).toBe(true)

    await wrapper.find('.ts-drawer__close').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
    vi.advanceTimersByTime(350)
    await nextTick()
    expect(wrapper.emitted('closed')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([false])
    wrapper.unmount()
  })

  it('reacts to model changes, escape and scroll locking', async () => {
    vi.useFakeTimers()
    stubRaf()
    const wrapper = mount(Drawer, {
      props: { modelValue: false, closeOnPressEscape: true, lockScroll: true },
    })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(document.body.style.overflow).toBe('hidden')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('close')).toBeTruthy()

    await wrapper.setProps({ modelValue: false })
    await nextTick()
    expect(document.body.style.overflow).toBe('')
    wrapper.unmount()
  })

  it('ignores escape and modal clicks when disabled', async () => {
    const wrapper = mount(Drawer, {
      props: { modelValue: false, closeOnPressEscape: false, closeOnClickModal: false, lockScroll: false },
    })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(document.body.style.overflow).toBe('')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('close')).toBeFalsy()
    await wrapper.find('.ts-modal').trigger('click')
    expect(wrapper.emitted('close')).toBeFalsy()
    wrapper.unmount()
  })

  it('closes through the modal and guards against double close', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Drawer, { props: { modelValue: true } })
    await wrapper.find('.ts-modal').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
    const closeBtn = wrapper.find('.ts-drawer__close').element
    closeBtn.dispatchEvent(new MouseEvent('click'))
    expect(wrapper.emitted('close')).toHaveLength(1)
    vi.advanceTimersByTime(350)
    await nextTick()
    wrapper.unmount()
  })

  it('supports async beforeClose and destroyOnClose', async () => {
    vi.useFakeTimers()
    stubRaf()
    const beforeClose = vi.fn(() => Promise.resolve())
    const wrapper = mount(Drawer, {
      props: { modelValue: true, destroyOnClose: true, beforeClose },
    })
    await nextTick()
    await nextTick()
    await wrapper.find('.ts-drawer__close').trigger('click')
    await Promise.resolve()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.emitted('close')).toBeTruthy()
    vi.advanceTimersByTime(350)
    await nextTick()
    expect(wrapper.find('.ts-drawer').exists()).toBe(false)

    await wrapper.setProps({ modelValue: false })
    await nextTick()
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(wrapper.find('.ts-drawer').exists()).toBe(true)
    wrapper.unmount()
  })

  it('computes sizes, directions and skips modal/close', async () => {
    stubRaf()
    const vertical = mount(Drawer, {
      props: { modelValue: true, size: 320, direction: 'ttb', modal: false, showClose: false },
      slots: { title: () => 'SlotTitle' },
    })
    await nextTick()
    expect(vertical.find('.ts-drawer').attributes('style')).toContain('height: 320px')
    expect(vertical.find('.ts-drawer').classes()).toContain('ts-drawer--ttb')
    expect(vertical.find('.ts-modal').exists()).toBe(false)
    expect(vertical.find('.ts-drawer__close').exists()).toBe(false)
    expect(vertical.find('.ts-drawer__title').text()).toBe('SlotTitle')
    vertical.unmount()

    const horizontal = mount(Drawer, { props: { modelValue: true, size: '30%', direction: 'ltr' } })
    await nextTick()
    expect(horizontal.find('.ts-drawer').attributes('style')).toContain('width: 30%')
    horizontal.unmount()
  })

  it('skips focus trapping without focusable elements', async () => {
    stubRaf()
    const wrapper = mount(Drawer, {
      props: { modelValue: true, showClose: false },
      attachTo: document.body,
    })
    await nextTick()
    const drawer = wrapper.find('.ts-drawer').element
    const tab = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true })
    drawer.dispatchEvent(tab)
    expect(tab.defaultPrevented).toBe(false)
    wrapper.unmount()
  })
})

describe('dialog and drawer installers', () => {
  it('registers both components on an app', () => {
    const app = createApp(defineComponent({ render: () => null }))
    installDialog(app)
    installDrawer(app)
    expect(app._context.components.TsDialog).toBeTruthy()
    expect(app._context.components.TsDrawer).toBeTruthy()
  })
})

describe('opened emit validators', () => {
  it('covers the opened validators of Dialog and Drawer', () => {
    const dialog = mount(Dialog, { props: { modelValue: false } })
    dialog.vm.$emit('opened')
    expect(dialog.emitted('opened')).toBeTruthy()

    const drawer = mount(Drawer, { props: { modelValue: false } })
    drawer.vm.$emit('opened')
    expect(drawer.emitted('opened')).toBeTruthy()
  })
})