import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  hasClass,
  addClass,
  removeClass,
  toggleClass,
  getStyle,
  setStyle,
  getOffset,
  getSize,
  getRelativePosition,
  appendToBody,
  createElement,
  isElement,
  getScrollContainer,
  getViewportSize,
  isInViewport,
  nextFrame,
  observeResize,
  onClient,
  isClient,
  isServer,
} from '@ts-element-ui/utils'

const cleanup: HTMLElement[] = []
function make(tag = 'div'): HTMLElement {
  const el = document.createElement(tag)
  cleanup.push(el)
  return el
}

afterEach(() => {
  cleanup.splice(0).forEach(el => el.remove())
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('dom: class helpers', () => {
  it('hasClass guards and throws', () => {
    expect(hasClass(null as never, 'a')).toBe(false)
    expect(hasClass(make(), '')).toBe(false)
    expect(() => hasClass(make(), 'a b')).toThrow('class name should not contain space')
    const el = make()
    el.classList.add('a')
    expect(hasClass(el, 'a')).toBe(true)
    expect(hasClass(el, 'b')).toBe(false)
  })

  it('addClass / removeClass handle multiple and empty classes', () => {
    const el = make()
    addClass(el, 'a  b')
    expect(el.classList.contains('a')).toBe(true)
    expect(el.classList.contains('b')).toBe(true)
    addClass(null as never, 'x')
    addClass(el, '')
    removeClass(el, 'a b')
    expect(el.classList.contains('a')).toBe(false)
    removeClass(null as never, 'x')
    removeClass(el, '')
  })

  it('toggleClass supports force', () => {
    const el = make()
    toggleClass(el, 'a')
    expect(el.classList.contains('a')).toBe(true)
    toggleClass(el, 'a', false)
    expect(el.classList.contains('a')).toBe(false)
    toggleClass(el, 'a', true)
    expect(el.classList.contains('a')).toBe(true)
    toggleClass(null as never, 'a')
    toggleClass(el, '')
  })
})

describe('dom: style helpers', () => {
  it('getStyle guards and reads computed styles', () => {
    expect(getStyle(null as never, 'color')).toBe('')
    expect(getStyle(make(), '')).toBe('')
    const el = make()
    el.style.color = 'red'
    expect(getStyle(el, 'color')).toBe('rgb(255, 0, 0)')
    expect(getStyle(el, 'not-a-real-property')).toBe('')
  })

  it('setStyle handles object, string and guards', () => {
    const el = make()
    setStyle(el, { color: 'blue', fontSize: '12px' })
    expect(el.style.color).toBe('blue')
    expect(el.style.fontSize).toBe('12px')
    setStyle(el, 'color', 'green')
    expect(el.style.color).toBe('green')
    setStyle(el, 'color')
    setStyle(null as never, 'color', 'red')
  })
})

describe('dom: geometry helpers', () => {
  it('getOffset / getSize guard and compute', () => {
    expect(getOffset(null as never)).toEqual({ top: 0, left: 0 })
    expect(getSize(null as never)).toEqual({ width: 0, height: 0 })

    const el = make()
    el.getBoundingClientRect = () =>
      ({ top: 10, left: 20, width: 30, height: 40, right: 50, bottom: 50, x: 0, y: 0, toJSON() {} }) as DOMRect
    expect(getOffset(el)).toEqual({ top: 10, left: 20 })
    expect(getSize(el)).toEqual({ width: 30, height: 40 })
  })

  it('getRelativePosition', () => {
    const el = make()
    const parent = make()
    el.getBoundingClientRect = () => ({ top: 100, left: 200, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON() {} }) as DOMRect
    parent.getBoundingClientRect = () => ({ top: 40, left: 60, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON() {} }) as DOMRect
    expect(getRelativePosition(el, parent)).toEqual({ top: 60, left: 140 })
  })

  it('appendToBody / createElement / isElement', () => {
    const el = make()
    expect(appendToBody(el)).toBe(el)
    expect(el.parentElement).toBe(document.body)

    const created = createElement('span', 'x', 'hi')
    expect(created.className).toBe('x')
    expect(created.textContent).toBe('hi')
    const bare = createElement('div')
    expect(bare.className).toBe('')
    expect(bare.textContent).toBe('')

    expect(isElement(created)).toBe(true)
    expect(isElement('nope')).toBe(false)
  })

  it('getScrollContainer finds scroll/auto parents and falls back to window', () => {
    const parent = make()
    parent.style.overflow = 'auto'
    const child = make()
    parent.appendChild(child)
    expect(getScrollContainer(child)).toBe(parent)

    parent.style.overflow = 'scroll'
    expect(getScrollContainer(child)).toBe(parent)

    const plain = make()
    plain.style.overflow = 'hidden'
    const plainChild = make()
    plain.appendChild(plainChild)
    expect(getScrollContainer(plainChild)).toBe(window)
  })

  it('getViewportSize reads window size', () => {
    expect(getViewportSize()).toEqual({ width: window.innerWidth, height: window.innerHeight })
  })

  it('isInViewport covers all boundary branches', () => {
    expect(isInViewport(null as never)).toBe(false)
    const el = make()
    const viewport = getViewportSize()

    el.getBoundingClientRect = () =>
      ({ top: 10, left: 10, right: 100, bottom: 100, width: 90, height: 90, x: 0, y: 0, toJSON() {} }) as DOMRect
    expect(isInViewport(el)).toBe(true)

    // each false branch
    el.getBoundingClientRect = () =>
      ({ top: -1000, left: 10, right: 100, bottom: 100, width: 1000, height: 1, x: 0, y: 0, toJSON() {} }) as DOMRect
    expect(isInViewport(el, 0)).toBe(false)

    el.getBoundingClientRect = () =>
      ({ top: 10, left: -1000, right: 100, bottom: 100, width: 1, height: 1000, x: 0, y: 0, toJSON() {} }) as DOMRect
    expect(isInViewport(el, 0)).toBe(false)

    el.getBoundingClientRect = () =>
      ({ top: 10, left: 10, right: 100, bottom: viewport.height + 1000, width: 90, height: 1000, x: 0, y: 0, toJSON() {} }) as DOMRect
    expect(isInViewport(el, 0)).toBe(false)

    el.getBoundingClientRect = () =>
      ({ top: 10, left: 10, right: viewport.width + 1000, bottom: 100, width: 1000, height: 90, x: 0, y: 0, toJSON() {} }) as DOMRect
    expect(isInViewport(el, 0)).toBe(false)
  })

  it('nextFrame runs two animation frames', () => {
    let frames = 0
    const raf = vi.fn((cb: FrameRequestCallback) => {
      frames++
      cb(0)
      return 0
    })
    vi.stubGlobal('requestAnimationFrame', raf)
    const cb = vi.fn()
    nextFrame(cb)
    expect(frames).toBe(2)
    expect(cb).toHaveBeenCalled()
  })

  it('observeResize forwards entries and disconnects', () => {
    let captured: ((entries: unknown[]) => void) | null = null
    const disconnect = vi.fn()
    const observe = vi.fn()
    class RO {
      constructor(cb: (entries: unknown[]) => void) {
        captured = cb
      }
      observe = observe
      disconnect = disconnect
    }
    vi.stubGlobal('ResizeObserver', RO)

    const el = make()
    const cb = vi.fn()
    const dispose = observeResize(el, cb)
    captured!([{}, {}])
    expect(cb).toHaveBeenCalledTimes(2)
    dispose()
    expect(disconnect).toHaveBeenCalled()
    expect(observe).toHaveBeenCalledWith(el)
  })
})

describe('env: SSR guards', () => {
  it('reports client environment', () => {
    expect(isClient).toBe(true)
    expect(isServer).toBe(false)
    expect(onClient(() => 1)).toBe(1)
    expect(onClient(() => {
      throw new Error('x')
    }, 2)).toBe(2)
  })

  it('falls back when executed in a server-like environment', async () => {
    vi.resetModules()
    vi.stubGlobal('window', undefined)
    const mod = await import('../../utils/src/env')
    expect(mod.isClient).toBe(false)
    expect(mod.isServer).toBe(true)
    expect(mod.onClient(() => 1)).toBeUndefined()
    expect(mod.onClient(() => 1, 9)).toBe(9)
    vi.unstubAllGlobals()
  })
})