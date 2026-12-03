import { describe, it, expect, vi, afterEach } from 'vitest'
import { computePosition, getScrollParent, createAutoUpdate } from '@ts-element-ui/utils'

function rect(top: number, left: number, width: number, height: number): DOMRect {
  return {
    top, left, width, height,
    right: left + width, bottom: top + height,
    x: left, y: top, toJSON() {},
  } as DOMRect
}

function elWithRect(r: DOMRect): HTMLElement {
  return { getBoundingClientRect: () => r } as unknown as HTMLElement
}

const target = elWithRect(rect(0, 0, 50, 30))
const reference = elWithRect(rect(100, 100, 100, 20))

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('computePosition', () => {
  it('places bottom centered and applies shift', () => {
    const r = computePosition({ target, reference, placement: 'bottom', boundary: window })
    expect(r).toEqual({ top: 124, left: 125, placement: 'bottom' })
  })

  it('skips shift when autoShift is false', () => {
    const r = computePosition({ target, reference, placement: 'bottom', autoShift: false })
    expect(r).toEqual({ top: 124, left: 125, placement: 'bottom' })
  })

  it('flips when the preferred side overflows', () => {
    const ref = elWithRect(rect(0, 100, 100, 20))
    const r = computePosition({ target, reference: ref, placement: 'top', boundary: window })
    expect(r.placement).toBe('bottom')
    expect(r.top).toBe(24)
  })

  it('does not flip when autoFlip is false and shifts into the boundary', () => {
    const ref = elWithRect(rect(0, 100, 100, 20))
    const r = computePosition({ target, reference: ref, placement: 'top', autoFlip: false })
    expect(r.top).toBe(8)
    expect(r.left).toBe(125)
  })

  it('supports left and right placements', () => {
    expect(computePosition({ target, reference, placement: 'left' })).toEqual({
      top: 95, left: 46, placement: 'left',
    })
    expect(computePosition({ target, reference, placement: 'right' })).toEqual({
      top: 95, left: 204, placement: 'right',
    })
  })

  it('covers every placement alignment', () => {
    const bigBoundary = elWithRect(rect(0, 0, 5000, 5000))
    const placements = [
      'top', 'top-start', 'top-end',
      'bottom', 'bottom-start', 'bottom-end',
      'left', 'left-start', 'left-end',
      'right', 'right-start', 'right-end',
    ] as const
    for (const p of placements) {
      const r = computePosition({ target, reference, placement: p, boundary: bigBoundary })
      expect(typeof r.top).toBe('number')
      expect(typeof r.left).toBe('number')
    }
  })

  it('handles an unknown base placement', () => {
    const bigBoundary = elWithRect(rect(0, 0, 5000, 5000))
    const r = computePosition({
      target, reference, placement: 'center' as never, boundary: bigBoundary,
    })
    expect(r.placement).toBe('top')
  })

  it('shifts when every candidate overflows (all four corrections)', () => {
    const bigTarget = elWithRect(rect(0, 0, 2000, 2000))
    const r = computePosition({
      target: bigTarget, reference, placement: 'bottom', boundary: window,
    })
    expect(r).toEqual({ top: -1240, left: -984, placement: 'bottom' })
  })

  it('returns raw first placement when all overflow without shift', () => {
    const bigTarget = elWithRect(rect(0, 0, 2000, 2000))
    const r = computePosition({
      target: bigTarget, reference, placement: 'bottom', autoShift: false,
    })
    expect(r).toEqual({ top: 124, left: -850, placement: 'bottom' })
  })
})

describe('getScrollParent', () => {
  it('finds overflow auto/scroll ancestors', () => {
    const parent = document.createElement('div')
    parent.style.overflow = 'scroll'
    const child = document.createElement('div')
    parent.appendChild(child)
    document.body.appendChild(parent)

    expect(getScrollParent(child)).toBe(parent)

    parent.style.overflow = 'auto'
    expect(getScrollParent(child)).toBe(parent)
  })

  it('falls back to window', () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    expect(getScrollParent(el)).toBe(window)
  })

  it('walks up non-scrollable ancestors', () => {
    const outer = document.createElement('div')
    outer.style.overflow = 'hidden'
    const inner = document.createElement('div')
    inner.style.overflow = 'hidden'
    const el = document.createElement('div')
    outer.appendChild(inner)
    inner.appendChild(el)
    document.body.appendChild(outer)
    expect(getScrollParent(el)).toBe(window)
  })
})

describe('createAutoUpdate', () => {
  it('registers and removes scroll/resize listeners', () => {
    const parent = document.createElement('div')
    parent.style.overflow = 'auto'
    const child = document.createElement('div')
    parent.appendChild(child)
    document.body.appendChild(parent)

    const addParent = vi.spyOn(parent, 'addEventListener')
    const removeParent = vi.spyOn(parent, 'removeEventListener')
    const addWin = vi.spyOn(window, 'addEventListener')
    const removeWin = vi.spyOn(window, 'removeEventListener')

    const update = vi.fn()
    const dispose = createAutoUpdate(update, child, child)

    expect(addParent).toHaveBeenCalledWith('scroll', update, true)
    expect(addWin).toHaveBeenCalledWith('scroll', update, true)
    expect(addWin).toHaveBeenCalledWith('resize', update)

    dispose()
    expect(removeParent).toHaveBeenCalledWith('scroll', update, true)
    expect(removeWin).toHaveBeenCalledWith('scroll', update, true)
    expect(removeWin).toHaveBeenCalledWith('resize', update)
  })
})