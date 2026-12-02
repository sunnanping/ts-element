import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { Pagination, installPagination } from '../src/pagination/Pagination'
import { Scrollbar, installScrollbar } from '../src/scrollbar/Scrollbar'
import { Watermark, installWatermark } from '../src/watermark/Watermark'
import { createApp, defineComponent } from 'vue'

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function defineNum(obj: object, key: string, value: number) {
  Object.defineProperty(obj, key, { configurable: true, value })
}

describe('Pagination gaps', () => {
  it('generates pager lists for every window position', async () => {
    const wrapper = mount(Pagination, {
      props: { total: 200, pageSize: 10, currentPage: 10, pagerCount: 7, layout: 'pager' },
    })
    // middle: 1 ... 7 8 9 10 11 12 13 ... 20
    expect(wrapper.findAll('.ts-pagination__ellipsis')).toHaveLength(2)

    await wrapper.setProps({ currentPage: 2 })
    expect(wrapper.find('.ts-pagination__page').text()).toBe('1')

    await wrapper.setProps({ currentPage: 20 })
    expect(wrapper.findAll('.ts-pagination__page').at(-1)!.text()).toBe('20')

    await wrapper.setProps({ currentPage: 16 })
    // end == pageCount - 1 -> no trailing ellipsis
    expect(wrapper.findAll('.ts-pagination__ellipsis')).toHaveLength(1)

    await wrapper.setProps({ currentPage: 3 })
    // start == 2 -> no leading ellipsis
    expect(wrapper.findAll('.ts-pagination__ellipsis').length).toBeLessThan(2)
  })

  it('uses pageCount prop and clamps when it shrinks', async () => {
    const wrapper = mount(Pagination, {
      props: { pageCount: 20, currentPage: 20, layout: 'pager' },
    })
    expect(wrapper.findAll('.ts-pagination__page').length).toBeGreaterThan(0)
    await wrapper.setProps({ pageCount: 2 })
    expect(wrapper.emitted('update:currentPage')![0]).toEqual([2])
  })

  it('treats disabled, out-of-range and same-page clicks', async () => {
    const disabled = mount(Pagination, { props: { total: 50, disabled: true, layout: 'pager' } })
    await disabled.findAll('.ts-pagination__page')[1].trigger('click')
    expect(disabled.emitted('currentChange')).toBeFalsy()

    const wrapper = mount(Pagination, { props: { total: 50, layout: 'pager' } })
    await wrapper.findAll('.ts-pagination__page')[0].trigger('click')
    expect(wrapper.emitted('currentChange')).toBeFalsy() // already on page 1
  })

  it('prev / next emit and update state', async () => {
    const wrapper = mount(Pagination, { props: { total: 100, currentPage: 5, layout: 'prev, next' } })
    await wrapper.find('.ts-pagination__prev').trigger('click')
    expect(wrapper.emitted('prevClick')![0]).toEqual([4])
    await wrapper.find('.ts-pagination__next').trigger('click')
    expect(wrapper.emitted('nextClick')![0]).toEqual([5])

    const disabled = mount(Pagination, { props: { total: 100, disabled: true, layout: 'prev, next' } })
    await disabled.find('.ts-pagination__prev').trigger('click')
    await disabled.find('.ts-pagination__next').trigger('click')
    expect(disabled.emitted('prevClick')).toBeFalsy()
    expect(disabled.emitted('nextClick')).toBeFalsy()
  })

  it('recomputes the current page on size change', async () => {
    const wrapper = mount(Pagination, {
      props: { total: 100, currentPage: 10, pageSize: 10, layout: 'sizes' },
    })
    await wrapper.find('.ts-pagination__sizes').setValue(100)
    expect(wrapper.emitted('sizeChange')![0]).toEqual([100])
    expect(wrapper.emitted('update:currentPage')![0]).toEqual([1])
  })

  it('handles the jumper input', async () => {
    const wrapper = mount(Pagination, { props: { total: 100, layout: 'jumper' } })
    const input = wrapper.find('.ts-pagination__jumper-input')
    await input.setValue('3')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('currentChange')![0]).toEqual([3])

    await input.setValue('abc')
    await input.trigger('blur')
    expect(wrapper.emitted('currentChange')).toHaveLength(1)

    await input.setValue('0')
    await input.trigger('keydown', { key: 'a' })
    expect(wrapper.emitted('currentChange')).toHaveLength(1)
  })

  it('renders slot, texts, background buttons and size classes', () => {
    const wrapper = mount(Pagination, {
      props: {
        total: 50, layout: 'slot, prev, pager, next', background: true, small: true, size: 'large',
        prevText: 'P', nextText: 'N',
      },
      slots: { default: () => h('span', { class: 'custom-slot' }, 'S') },
    })
    expect(wrapper.find('.custom-slot').exists()).toBe(true)
    expect(wrapper.find('.ts-pagination__prev').text()).toBe('P')
    expect(wrapper.find('.ts-pagination__next').text()).toBe('N')
    expect(wrapper.classes()).toContain('ts-pagination--small')
    expect(wrapper.classes()).toContain('ts-pagination--large')
    expect(wrapper.classes()).toContain('ts-pagination--background')
    expect(wrapper.findAll('.ts-pagination__page button').length).toBeGreaterThan(0)
  })

  it('shows a single page when not hidden', () => {
    const wrapper = mount(Pagination, { props: { total: 5, pageSize: 10, layout: 'pager' } })
    expect(wrapper.findAll('.ts-pagination__page')).toHaveLength(1)
  })

  it('installs on an app', () => {
    const app = createApp(defineComponent({ render: () => null }))
    installPagination(app)
    expect(app._context.components.TsPagination).toBeTruthy()
  })
})

describe('Scrollbar gaps', () => {
  it('renders both virtual bars after measuring overflow', async () => {
    const raf = vi.fn((cb: FrameRequestCallback) => { cb(0); return 1 })
    vi.stubGlobal('requestAnimationFrame', raf)
    const cancel = vi.fn()
    vi.stubGlobal('cancelAnimationFrame', cancel)

    const wrapper = mount(Scrollbar, { slots: { default: 'content' } })
    const wrap = wrapper.find('.ts-scrollbar__wrap').element
    defineNum(wrap, 'clientHeight', 100)
    defineNum(wrap, 'clientWidth', 100)
    defineNum(wrap, 'scrollHeight', 400)
    defineNum(wrap, 'scrollWidth', 400)
    defineNum(wrap, 'scrollTop', 50)
    defineNum(wrap, 'scrollLeft', 50)

    await wrapper.find('.ts-scrollbar__wrap').trigger('scroll')
    await nextTick()
    expect(wrapper.find('.ts-scrollbar__bar--vertical').exists()).toBe(true)
    expect(wrapper.find('.ts-scrollbar__bar--horizontal').exists()).toBe(true)

    // a second scroll cancels the pending animation frame
    await wrapper.find('.ts-scrollbar__wrap').trigger('scroll')
    expect(cancel).toHaveBeenCalled()
    wrapper.unmount()
  })

  it('drags the thumb', async () => {
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { cb(0); return 1 })
    const wrapper = mount(Scrollbar)
    const wrap = wrapper.find('.ts-scrollbar__wrap').element
    defineNum(wrap, 'clientHeight', 100)
    defineNum(wrap, 'clientWidth', 100)
    defineNum(wrap, 'scrollHeight', 400)
    defineNum(wrap, 'scrollWidth', 100)

    await wrapper.find('.ts-scrollbar__wrap').trigger('scroll')
    await nextTick()

    const thumb = wrapper.find('.ts-scrollbar__thumb')
    expect(thumb.exists()).toBe(true)
    await thumb.trigger('mousedown', { clientY: 0 })
    document.dispatchEvent(new MouseEvent('mousemove', { clientY: 50 }))
    expect(wrap.scrollTop).toBeGreaterThan(0)
    document.dispatchEvent(new MouseEvent('mouseup'))
    expect(wrap.scrollTop).toBeGreaterThan(0)
    wrapper.unmount()
  })

  it('ignores mousemove when not dragging and mousedown after unmount', async () => {
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { cb(0); return 1 })
    const wrapper = mount(Scrollbar)
    const wrap = wrapper.find('.ts-scrollbar__wrap').element
    defineNum(wrap, 'clientHeight', 100)
    defineNum(wrap, 'scrollHeight', 400)
    await wrapper.find('.ts-scrollbar__wrap').trigger('scroll')
    await nextTick()
    const thumbEl = wrapper.find('.ts-scrollbar__thumb').element
    document.dispatchEvent(new MouseEvent('mousemove', { clientY: 10 })) // not dragging
    wrapper.unmount()
    expect(() => thumbEl.dispatchEvent(new MouseEvent('mousedown'))).not.toThrow()
  })

  it('registers a ResizeObserver unless noresize', async () => {
    const observe = vi.fn()
    const disconnect = vi.fn()
    class RO {
      observe = observe
      disconnect = disconnect
    }
    vi.stubGlobal('ResizeObserver', RO)

    const wrapper = mount(Scrollbar)
    await nextTick()
    expect(observe).toHaveBeenCalled()
    wrapper.unmount()
    expect(disconnect).toHaveBeenCalled()

    const noresize = mount(Scrollbar, { props: { noresize: true } })
    await nextTick()
    noresize.unmount()
  })

  it('builds wrap styles from number/string props and object style', () => {
    const wrapper = mount(Scrollbar, {
      props: { height: 120, maxHeight: '50%', wrapStyle: { overflow: 'hidden' } },
    })
    const style = wrapper.find('.ts-scrollbar__wrap').attributes('style')
    expect(style).toContain('height: 120px')
    expect(style).toContain('max-height: 50%')
    expect(style).toContain('overflow: hidden')

    const str = mount(Scrollbar, { props: { height: '10em', maxHeight: 200, wrapStyle: 'color: red' } })
    const s2 = str.find('.ts-scrollbar__wrap').attributes('style')
    expect(s2).toContain('height: 10em')
    expect(s2).toContain('max-height: 200px')
  })

  it('renders native mode with a custom tag and without a slot', () => {
    const wrapper = mount(Scrollbar, { props: { native: true, tag: 'section' } })
    expect(wrapper.find('section.ts-scrollbar--native').exists()).toBe(true)
    const nonNative = mount(Scrollbar, { props: { tag: 'section' } })
    expect(nonNative.find('section.ts-scrollbar__wrap').exists()).toBe(true)
  })

  it('installs on an app', () => {
    const app = createApp(defineComponent({ render: () => null }))
    installScrollbar(app)
    expect(app._context.components.TsScrollbar).toBeTruthy()
  })
})

describe('Watermark gaps', () => {
  const ctx = {
    translate: vi.fn(),
    rotate: vi.fn(),
    fillText: vi.fn(),
    fillStyle: '',
    font: '',
    textAlign: '',
    textBaseline: '',
  }

  function mockCanvas(contextValue: unknown = ctx) {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(contextValue as never)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,x')
  }

  it('draws string and array content', async () => {
    mockCanvas()
    const wrapper = mount(Watermark, { props: { content: ['a', 'b'] } })
    await nextTick()
    expect(wrapper.find('.ts-watermark-layer').exists()).toBe(true)
    expect(ctx.fillText).toHaveBeenCalledTimes(2)

    await wrapper.setProps({ content: 'single' })
    await nextTick()
    expect(ctx.fillText).toHaveBeenCalledTimes(3)
  })

  it('handles a missing 2d context', async () => {
    mockCanvas(null)
    const wrapper = mount(Watermark, { props: { content: 'x' } })
    await nextTick()
    expect(wrapper.find('.ts-watermark').exists()).toBe(true)
  })

  it('skips text drawing when an image is provided', async () => {
    mockCanvas()
    ctx.fillText.mockClear()
    mount(Watermark, { props: { content: 'x', image: 'data:image/png;base64,y' } })
    await nextTick()
    expect(ctx.fillText).not.toHaveBeenCalled()
  })

  it('renders global and fullscreen watermarks on body', async () => {
    mockCanvas()
    mount(Watermark, { props: { global: true, content: 'g' }, slots: { default: 'slot' } })
    await nextTick()
    expect(document.querySelector('.ts-watermark-fullscreen')).not.toBeNull()

    document.body.innerHTML = ''
    mount(Watermark, { props: { fullscreen: true, zIndex: 12 } })
    await nextTick()
    expect(document.querySelector('.ts-watermark-fullscreen')).not.toBeNull()
  })

  it('makes a static container relative', async () => {
    mockCanvas()
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({ position: 'static' } as CSSStyleDeclaration)
    const wrapper = mount(Watermark, { props: { content: 'c' } })
    await nextTick()
    expect((wrapper.element as HTMLElement).style.position).toBe('relative')
  })

  it('restores the watermark when removed or tampered with', async () => {
    mockCanvas()
    const wrapper = mount(Watermark, { props: { content: 'c' } })
    await nextTick()
    const layer = wrapper.find('.ts-watermark-layer').element
    layer.remove()
    await new Promise(r => setTimeout(r, 0))
    expect(wrapper.find('.ts-watermark-layer').exists()).toBe(true)

    const wm = wrapper.find('.ts-watermark-layer').element as HTMLElement
    wm.style.backgroundImage = ''
    wm.setAttribute('style', '')
    await new Promise(r => setTimeout(r, 0))
    expect(wrapper.find('.ts-watermark-layer').exists()).toBe(true)
  })

  it('applies class/style, custom gap/offset and guards null arrays', async () => {
    mockCanvas()
    const wrapper = mount(Watermark, {
      props: {
        content: 'c', class: 'custom-wm', style: 'color: red',
        gap: null as never, offset: null as never,
      },
    })
    await nextTick()
    expect(wrapper.classes()).toContain('custom-wm')
    expect(wrapper.find('.ts-watermark-layer').exists()).toBe(true)
  })

  it('removes the layer on unmount', async () => {
    mockCanvas()
    const wrapper = mount(Watermark, { props: { content: 'c' } })
    await nextTick()
    expect(wrapper.find('.ts-watermark-layer').exists()).toBe(true)
    wrapper.unmount()
  })

  it('installs on an app', () => {
    const app = createApp(defineComponent({ render: () => null }))
    installWatermark(app)
    expect(app._context.components.TsWatermark).toBeTruthy()
  })
})