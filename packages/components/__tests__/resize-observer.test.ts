import { describe, it, expect, vi, afterEach } from 'vitest'
import { defineComponent, h, createApp } from 'vue'
import { mount } from '@vue/test-utils'
import { ResizeObserver, installResizeObserver } from '../src/resize-observer/ResizeObserver'

let lastCallback: ((entries: unknown[]) => void) | null = null
let observe: ReturnType<typeof vi.fn>
let disconnect: ReturnType<typeof vi.fn>

function installMock() {
  observe = vi.fn()
  disconnect = vi.fn()
  class RO {
    constructor(cb: (entries: unknown[]) => void) {
      lastCallback = cb
    }
    observe = observe
    disconnect = disconnect
  }
  vi.stubGlobal('ResizeObserver', RO)
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('ResizeObserver component', () => {
  it('observes the rendered element and forwards entries', () => {
    installMock()
    const onResize = vi.fn()
    const wrapper = mount(ResizeObserver, { props: { onResize } })

    expect(observe).toHaveBeenCalledWith(wrapper.element, { box: 'content-box' })
    lastCallback!([{ a: 1 }, { b: 2 }])
    expect(onResize).toHaveBeenCalledTimes(2)

    wrapper.unmount()
    expect(disconnect).toHaveBeenCalled()
  })

  it('skips observation when disabled', () => {
    installMock()
    const wrapper = mount(ResizeObserver, { props: { onResize: vi.fn(), disabled: true } })
    expect(observe).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('skips observation when ResizeObserver is unavailable', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    const wrapper = mount(ResizeObserver, { props: { onResize: vi.fn() } })
    expect(wrapper.find('.ts-resize-observer').exists()).toBe(true)
    wrapper.unmount()
  })

  it('restarts when box or disabled changes', async () => {
    installMock()
    const wrapper = mount(ResizeObserver, { props: { onResize: vi.fn(), box: 'content-box' } })
    expect(observe).toHaveBeenCalledTimes(1)

    await wrapper.setProps({ box: 'border-box' })
    expect(disconnect).toHaveBeenCalled()
    expect(observe).toHaveBeenCalledTimes(2)
    expect(observe).toHaveBeenLastCalledWith(expect.anything(), { box: 'border-box' })

    await wrapper.setProps({ disabled: true })
    expect(observe).toHaveBeenCalledTimes(2)

    await wrapper.setProps({ disabled: false })
    expect(observe).toHaveBeenCalledTimes(3)

    wrapper.unmount()
  })

  it('renders slot content', () => {
    installMock()
    const wrapper = mount(ResizeObserver, {
      props: { onResize: vi.fn() },
      slots: { default: () => h('span', { class: 'child' }, 'x') },
    })
    expect(wrapper.find('.child').exists()).toBe(true)
    wrapper.unmount()
  })

  it('installs on an app', () => {
    const app = createApp(defineComponent({ render: () => null }))
    installResizeObserver(app)
    expect(app._context.components.TsResizeObserver).toBeTruthy()
  })
})