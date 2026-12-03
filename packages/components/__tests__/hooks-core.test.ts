import { describe, it, expect, vi, afterEach } from 'vitest'
import { defineComponent, h, ref, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { useToggle, useClickOutside, useFocus, useTimeout } from '@ts-element-ui/hooks'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('useToggle', () => {
  it('toggles and sets values', () => {
    const [state, toggle, set] = useToggle()
    expect(state.value).toBe(false)
    toggle()
    expect(state.value).toBe(true)
    set(false)
    expect(state.value).toBe(false)

    const [on] = useToggle(true)
    expect(on.value).toBe(true)
  })
})

describe('useClickOutside', () => {
  it('fires only for clicks outside the element', async () => {
    const handler = vi.fn()
    const Comp = defineComponent({
      setup() {
        const el = ref<HTMLElement | null>(null)
        useClickOutside(el, handler)
        return () => h('div', { ref: el, class: 'box' }, [h('span', { class: 'inner' })])
      },
    })
    const wrapper = mount(Comp, { attachTo: document.body })
    const box = wrapper.find('.box').element

    box.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(handler).not.toHaveBeenCalled()

    wrapper.find('.inner').element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(handler).not.toHaveBeenCalled()

    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(handler).toHaveBeenCalledTimes(1)

    wrapper.unmount()
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('ignores events when the ref is empty', async () => {
    const handler = vi.fn()
    const Comp = defineComponent({
      setup() {
        const el = ref<HTMLElement | null>(null)
        useClickOutside(el, handler)
        return () => h('div')
      },
    })
    mount(Comp)
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(handler).not.toHaveBeenCalled()
    await nextTick()
  })
})

describe('useFocus', () => {
  it('tracks focus state', () => {
    const { isFocused, onFocus, onBlur } = useFocus()
    expect(isFocused.value).toBe(false)
    onFocus()
    expect(isFocused.value).toBe(true)
    onBlur()
    expect(isFocused.value).toBe(false)
  })
})

describe('useTimeout', () => {
  it('starts, restarts and stops a timer', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    let api!: ReturnType<typeof useTimeout>
    const Comp = defineComponent({
      setup() {
        api = useTimeout(fn, 100)
        return () => h('div')
      },
    })
    const wrapper = mount(Comp)

    api.start()
    vi.advanceTimersByTime(50)
    api.start() // restart clears the first timer
    vi.advanceTimersByTime(50)
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(50)
    expect(fn).toHaveBeenCalledTimes(1)

    api.stop()
    expect(fn).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(500)
    expect(fn).toHaveBeenCalledTimes(1)

    // stopping an already-stopped timer is a no-op
    api.stop()
    wrapper.unmount()
  })

  it('clears the timer on unmount', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    let api!: ReturnType<typeof useTimeout>
    const Comp = defineComponent({
      setup() {
        api = useTimeout(fn, 100)
        return () => h('div')
      },
    })
    const wrapper = mount(Comp)
    api.start()
    wrapper.unmount()
    vi.advanceTimersByTime(200)
    expect(fn).not.toHaveBeenCalled()
  })
})