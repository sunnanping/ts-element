import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { vInfiniteScroll } from '../src/directives/infinite-scroll'
import { vLoading } from '../src/directives/loading'

const created: HTMLElement[] = []
function el(tag = 'div'): HTMLElement {
  const e = document.createElement(tag)
  created.push(e)
  return e
}
function defineNum(obj: object, key: string, value: number) {
  Object.defineProperty(obj, key, { configurable: true, value })
}

function binding(value: unknown, modifiers: Record<string, boolean> = {}): never {
  return { value, modifiers, oldValue: undefined, arg: undefined, instance: null, dir: null } as never
}

afterEach(() => {
  created.splice(0).forEach(e => e.remove())
  document.body.querySelectorAll('.ts-loading-mask').forEach(e => e.remove())
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('vInfiniteScroll', () => {
  it('ignores non-function values', () => {
    const e = el()
    vInfiniteScroll.mounted!(e, binding('nope'))
    expect(e.querySelector('.ts-infinite-scroll-sentinel')).toBeNull()
  })

  it('uses the element itself when it is scrollable', () => {
    const e = el()
    e.style.overflowY = 'auto'
    defineNum(e, 'scrollTop', 90)
    defineNum(e, 'clientHeight', 20)
    defineNum(e, 'scrollHeight', 100)
    const fn = vi.fn()
    const add = vi.spyOn(e, 'addEventListener')
    vInfiniteScroll.mounted!(e, binding(fn))
    expect(add).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true })
    e.dispatchEvent(new Event('scroll'))
    expect(fn).toHaveBeenCalled()
    vInfiniteScroll.unmounted!(e)
  })

  it('does not call back when not scrolled to the bottom or disabled', () => {
    const e = el()
    e.style.overflowY = 'auto'
    defineNum(e, 'scrollTop', 0)
    defineNum(e, 'clientHeight', 20)
    defineNum(e, 'scrollHeight', 1000)
    const fn = vi.fn()
    vInfiniteScroll.mounted!(e, binding(fn))
    e.dispatchEvent(new Event('scroll'))
    expect(fn).not.toHaveBeenCalled()

    vInfiniteScroll.unmounted!(e)

    const fn2 = vi.fn()
    vInfiniteScroll.mounted!(e, binding(fn2, { disabled: true }))
    defineNum(e, 'scrollTop', 990)
    e.dispatchEvent(new Event('scroll'))
    expect(fn2).not.toHaveBeenCalled()
    vInfiniteScroll.unmounted!(e)
  })

  it('finds a scrollable ancestor', () => {
    const parent = el()
    parent.style.overflowY = 'scroll'
    const child = el()
    parent.appendChild(child)
    const fn = vi.fn()
    vInfiniteScroll.mounted!(child, binding(fn))
    parent.dispatchEvent(new Event('scroll'))
    expect(fn).toHaveBeenCalled()
    vInfiniteScroll.unmounted!(child)
  })

  it('falls back to window scrolling', () => {
    const e = el()
    const fn = vi.fn()
    defineNum(window, 'scrollY', 0)
    defineNum(document.documentElement, 'scrollTop', 90)
    defineNum(document.documentElement, 'scrollHeight', 100)
    defineNum(window, 'innerHeight', 20)
    vInfiniteScroll.mounted!(e, binding(fn))
    window.dispatchEvent(new Event('scroll'))
    expect(fn).toHaveBeenCalled()
    vInfiniteScroll.unmounted!(e)
  })

  it('uses IntersectionObserver for scrolling containers', () => {
    let ioCallback!: (entries: { isIntersecting: boolean }[]) => void
    const observe = vi.fn()
    const disconnect = vi.fn()
    class IO {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        ioCallback = cb
      }
      observe = observe
      disconnect = disconnect
    }
    vi.stubGlobal('IntersectionObserver', IO)

    const e = el()
    e.style.overflowY = 'auto'
    const fn = vi.fn()
    vInfiniteScroll.mounted!(e, binding(fn))
    expect(e.querySelector('.ts-infinite-scroll-sentinel')).not.toBeNull()
    expect(observe).toHaveBeenCalled()

    ioCallback([{ isIntersecting: false }])
    expect(fn).not.toHaveBeenCalled()
    ioCallback([{ isIntersecting: true }])
    expect(fn).toHaveBeenCalledTimes(1)

    vInfiniteScroll.unmounted!(e)
    expect(disconnect).toHaveBeenCalled()
    expect(e.querySelector('.ts-infinite-scroll-sentinel')).toBeNull()
  })

  it('skips the observer callback when disabled', () => {
    let ioCallback!: (entries: { isIntersecting: boolean }[]) => void
    class IO {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        ioCallback = cb
      }
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', IO)
    const e = el()
    e.style.overflowY = 'auto'
    const fn = vi.fn()
    vInfiniteScroll.mounted!(e, binding(fn, { disabled: true }))
    ioCallback([{ isIntersecting: true }])
    expect(fn).not.toHaveBeenCalled()
    vInfiniteScroll.unmounted!(e)
  })

  it('triggers immediately when requested', async () => {
    const e = el()
    const fn = vi.fn()
    vInfiniteScroll.mounted!(e, binding(fn, { immediate: true }))
    await Promise.resolve()
    expect(fn).toHaveBeenCalled()
    vInfiniteScroll.unmounted!(e)
  })

  it('updated / unmounted are safe without a mounted context', () => {
    const e = el()
    expect(() => vInfiniteScroll.updated!(e, binding(() => {}, { disabled: true }))).not.toThrow()
    expect(() => vInfiniteScroll.unmounted!(e)).not.toThrow()

    vInfiniteScroll.mounted!(e, binding(() => {}))
    expect(() => vInfiniteScroll.updated!(e, binding(() => {}, { disabled: true }))).not.toThrow()
    vInfiniteScroll.unmounted!(e)
    // marker cleared, second unmount is a no-op
    vInfiniteScroll.unmounted!(e)
  })
})

describe('vLoading', () => {
  let parent: HTMLElement

  beforeEach(() => {
    parent = el()
    document.body.appendChild(parent)
  })

  it('mounts a mask for a boolean true value', () => {
    const target = el()
    parent.appendChild(target)
    vLoading.mounted!(target, binding(true))
    expect(document.body.querySelector('.ts-loading-mask')).not.toBeNull()
    vLoading.unmounted!(target)
    expect(document.body.querySelector('.ts-loading-mask')).toBeNull()
  })

  it('makes a static scroll parent relative', () => {
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      position: 'static', overflow: '', overflowY: '', overflowX: '',
    } as unknown as CSSStyleDeclaration)
    const target = el()
    document.body.appendChild(target)
    vLoading.mounted!(target, binding(true))
    expect(document.body.style.position).toBe('relative')
    vLoading.unmounted!(target)
  })

  it('does not create a mask for falsy values', () => {
    const target = el()
    parent.appendChild(target)
    vLoading.mounted!(target, binding(false))
    expect(parent.querySelector('.ts-loading-mask')).toBeNull()
    vLoading.unmounted!(target)
  })

  it('renders string text and object options', () => {
    const target = el()
    parent.appendChild(target)
    vLoading.mounted!(target, binding('加载中'))
    expect(document.body.querySelector('.ts-loading-text')!.textContent).toBe('加载中')
    vLoading.unmounted!(target)

    vLoading.mounted!(target, binding({ text: 'T', spinner: '<b class="custom"></b>', background: 'red' }))
    const mask = document.body.querySelector('.ts-loading-mask') as HTMLElement
    expect(mask.querySelector('.custom')).not.toBeNull()
    expect(mask.style.background).toBe('red')
    vLoading.unmounted!(target)
  })

  it('accepts an empty object as truthy', () => {
    const target = el()
    parent.appendChild(target)
    vLoading.mounted!(target, binding({}))
    expect(document.body.querySelector('.ts-loading-mask')).not.toBeNull()
    vLoading.unmounted!(target)
  })

  it('adds, removes and rebuilds the mask on update', () => {
    const target = el()
    parent.appendChild(target)
    vLoading.mounted!(target, binding(false))
    expect(parent.querySelector('.ts-loading-mask')).toBeNull()

    vLoading.updated!(target, binding(true))
    expect(document.body.querySelectorAll('.ts-loading-mask')).toHaveLength(1)

    vLoading.updated!(target, binding({ text: 'again' }))
    expect(document.body.querySelectorAll('.ts-loading-mask')).toHaveLength(1)
    expect(document.body.querySelector('.ts-loading-text')!.textContent).toBe('again')

    vLoading.updated!(target, binding(false))
    expect(document.body.querySelector('.ts-loading-mask')).toBeNull()

    vLoading.unmounted!(target)
  })

  it('updated / unmounted tolerate a missing context', () => {
    const target = el()
    expect(() => vLoading.updated!(target, binding(true))).not.toThrow()
    expect(() => vLoading.unmounted!(target)).not.toThrow()
  })

  it('walks up to a scrollable ancestor', () => {
    const scrollParent = el()
    scrollParent.style.overflow = 'auto'
    parent.appendChild(scrollParent)
    const target = el()
    scrollParent.appendChild(target)
    vLoading.mounted!(target, binding(true))
    expect(scrollParent.querySelector('.ts-loading-mask')).not.toBeNull()
    vLoading.unmounted!(target)
  })

  it('falls back to body when there is no scrollable ancestor', () => {
    const target = el()
    document.body.appendChild(target)
    vLoading.mounted!(target, binding(true))
    expect(document.body.querySelector('.ts-loading-mask')).not.toBeNull()
    vLoading.unmounted!(target)
  })
})