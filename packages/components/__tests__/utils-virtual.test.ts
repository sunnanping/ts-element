import { describe, it, expect } from 'vitest'
import { createVirtual, createFixedVirtual } from '@ts-element-ui/utils'

describe('createVirtual', () => {
  it('computes a fixed-height window', () => {
    const r = createVirtual({ count: 100, itemHeight: 20, viewportHeight: 200 })
    expect(r.totalHeight).toBe(2000)
    expect(r.startIndex).toBe(0)
    expect(r.endIndex).toBe(15)
    expect(r.startOffset).toBe(0)
    expect(r.items).toHaveLength(15)
    expect(r.items[0]).toEqual({ index: 0, height: 20, offset: 0 })
  })

  it('windows around a scroll offset', () => {
    const r = createVirtual({ count: 100, itemHeight: 20, viewportHeight: 200, scrollOffset: 500 })
    expect(r.startIndex).toBe(20)
    expect(r.startOffset).toBe(400)
    expect(r.items[0].offset).toBe(400)
  })

  it('supports a height function and custom overscan', () => {
    const r = createVirtual({
      count: 10,
      itemHeight: (i) => (i < 5 ? 10 : 20),
      viewportHeight: 40,
      scrollOffset: 0,
      overscan: 0,
    })
    expect(r.totalHeight).toBe(150)
    expect(r.startIndex).toBe(0)
  })

  it('handles an empty list', () => {
    const r = createVirtual({ count: 0, itemHeight: 20, viewportHeight: 200 })
    expect(r.totalHeight).toBe(0)
    expect(r.items).toEqual([])
    expect(r.startIndex).toBe(0)
    expect(r.endIndex).toBe(0)
  })

  it('keeps startIndex at 0 when scrolled past the end', () => {
    const r = createVirtual({ count: 10, itemHeight: 20, viewportHeight: 200, scrollOffset: 10000 })
    expect(r.startIndex).toBe(0)
  })

  it('handles a zero-height viewport', () => {
    const r = createVirtual({ count: 10, itemHeight: 20, viewportHeight: 0 })
    expect(r.endIndex).toBe(5)
  })
})

describe('createFixedVirtual', () => {
  it('computes a window with default overscan', () => {
    const r = createFixedVirtual(100, 20, 200, 0)
    expect(r.totalHeight).toBe(2000)
    expect(r.startIndex).toBe(0)
    expect(r.endIndex).toBe(20)
    expect(r.items).toHaveLength(20)
    expect(r.items[3]).toEqual({ index: 3, height: 20, offset: 60 })
  })

  it('respects scroll offset and custom overscan', () => {
    const r = createFixedVirtual(100, 20, 200, 500, 0)
    expect(r.startIndex).toBe(25)
    expect(r.startOffset).toBe(500)
    expect(r.endIndex).toBe(35)
  })

  it('clamps at the end of the list', () => {
    const r = createFixedVirtual(10, 20, 200, 1000, 0)
    expect(r.startIndex).toBe(10)
    expect(r.endIndex).toBe(10)
    expect(r.startOffset).toBe(200)
    expect(r.items).toEqual([])
  })
})