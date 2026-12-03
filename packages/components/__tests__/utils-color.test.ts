import { describe, it, expect } from 'vitest'
import { Color, generateThemePalette } from '@ts-element-ui/utils'

describe('Color parsing', () => {
  it('parses 3/6/8 digit hex', () => {
    expect(new Color('#f00').toHex()).toBe('#ff0000')
    expect(new Color('#00ff00').toHex()).toBe('#00ff00')
    expect(new Color('#0000ff80').toHex()).toBe('#0000ff80')
    expect(new Color('#abc').toRgb()).toBe('rgb(170, 187, 204)')
  })

  it('parses rgb / rgba', () => {
    expect(new Color('rgb(1, 2, 3)').toHex()).toBe('#010203')
    expect(new Color('rgba(1, 2, 3, 0.5)').toHex()).toBe('#01020380')
    expect(new Color('rgba(1, 2, 3, 1)').toHex()).toBe('#010203')
  })

  it('parses hsl / hsla', () => {
    expect(new Color('hsl(0, 100%, 50%)').toHex()).toBe('#ff0000')
    expect(new Color('hsla(0, 100%, 50%, 0.5)').toHex()).toBe('#ff000080')
  })

  it('parses RGB object input', () => {
    expect(new Color({ r: 10, g: 20, b: 30 }).toHex()).toBe('#0a141e')
  })

  it('parses HSL object input', () => {
    expect(new Color({ h: 0, s: 100, l: 50 }).toHex()).toBe('#ff0000')
  })

  it('parses HSV object input', () => {
    expect(new Color({ h: 0, s: 100, v: 100 }).toHex()).toBe('#ff0000')
  })

  it('throws on invalid input', () => {
    expect(() => new Color('nope')).toThrow('Cannot parse color')
    expect(() => new Color({} as never)).toThrow('Invalid color input')
  })
})

describe('Color output', () => {
  it('toHex can drop alpha', () => {
    expect(new Color({ r: 255, g: 0, b: 0, a: 0.5 }).toHex(false)).toBe('#ff0000')
    expect(new Color({ r: 255, g: 0, b: 0, a: 0.5 }).toHex()).toBe('#ff000080')
  })

  it('toRgb variants', () => {
    expect(new Color({ r: 1, g: 2, b: 3 }).toRgb()).toBe('rgb(1, 2, 3)')
    expect(new Color({ r: 1, g: 2, b: 3, a: 1 }).toRgb()).toBe('rgb(1, 2, 3)')
    expect(new Color({ r: 1, g: 2, b: 3, a: 0.25 }).toRgb()).toBe('rgba(1, 2, 3, 0.25)')
  })

  it('toHsl variants', () => {
    expect(new Color({ r: 255, g: 0, b: 0 }).toHsl()).toBe('hsl(0, 100%, 50%)')
    expect(new Color({ r: 255, g: 0, b: 0, a: 0.5 }).toHsl()).toBe('hsla(0, 100%, 50%, 0.5)')
  })

  it('toString / raw / isDark', () => {
    const c = new Color('#000000')
    expect(c.toString()).toBe('#000000')
    expect(c.raw()).toEqual({ r: 0, g: 0, b: 0, a: undefined })
    expect(c.isDark()).toBe(true)
    expect(new Color('#ffffff').isDark()).toBe(false)
  })
})

describe('Color operations', () => {
  const base = new Color('#808080')

  it('lighten / darken clamp lightness', () => {
    expect(base.lighten().toHex()).not.toBe('#808080')
    expect(base.lighten(10).toHex()).toBe('#ffffff')
    expect(base.darken(10).toHex()).toBe('#000000')
    expect(base.darken().toHex()).not.toBe('#808080')
  })

  it('saturate / desaturate clamp saturation', () => {
    expect(base.saturate().toHex()).not.toBe('#808080')
    expect(base.saturate(10).toHex()).toMatch(/^#ff/)
    expect(base.desaturate(10).toHex()).toBe('#808080')
    expect(base.desaturate().toHex()).not.toBe(base.saturate().toHex())
  })

  it('alpha clamps into [0,1]', () => {
    expect(base.alpha(2).toHex()).toBe('#808080')
    expect(base.alpha(-1).toHex()).toBe('#80808000')
  })

  it('mix accepts Color or string and clamps weight', () => {
    expect(new Color('#000000').mix('#ffffff').toHex()).toBe('#808080')
    expect(new Color('#000000').mix(new Color('#ffffff'), 0.25).toHex()).toBe('#bfbfbf')
    expect(new Color('#000000').mix('#ffffff', 2).toHex()).toBe('#000000')
    expect(new Color('#000000').mix('#ffffff', -1).toHex()).toBe('#ffffff')
  })

  it('mix carries alpha when either side has alpha', () => {
    expect(new Color('rgba(0,0,0,0)').mix('rgba(255,255,255,1)').toHex()).toBe('#80808080')
    // only the other side defines alpha
    expect(new Color('rgb(0,0,0)').mix('rgba(255,255,255,0.5)').toHex()).toBe('#808080bf')
    // only this side defines alpha
    expect(new Color('rgba(0,0,0,0.5)').mix('rgb(255,255,255)').toHex()).toBe('#808080bf')
  })
})

describe('Color conversion coverage', () => {
  it('covers all rgbToHsl max channels', () => {
    expect(new Color('rgb(128, 0, 64)').toHsl()).toMatch(/^hsl/)
    expect(new Color('rgb(128, 64, 0)').toHsl()).toMatch(/^hsl/)
    expect(new Color('rgb(0, 128, 64)').toHsl()).toMatch(/^hsl/)
    expect(new Color('rgb(0, 64, 128)').toHsl()).toMatch(/^hsl/)
    expect(new Color('rgb(128, 128, 128)').toHsl()).toMatch(/^hsl/)
  })

  it('covers hslToRgb hue branches', () => {
    for (const h of [0, 36, 200, 290, 300, 330]) {
      expect(new Color(`hsl(${h}, 100%, 50%)`).toHex()).toMatch(/^#[0-9a-f]{6}$/)
    }
    expect(new Color('hsl(0, 100%, 20%)').toHex()).toMatch(/^#[0-9a-f]{6}$/)
    expect(new Color('hsl(0, 0%, 50%)').toHex()).toBe('#808080')
  })

  it('covers every hsv hue range', () => {
    for (const h of [30, 90, 150, 210, 270, 330]) {
      expect(new Color({ h, s: 100, v: 100 }).toHex()).toMatch(/^#[0-9a-f]{6}$/)
    }
    expect(new Color({ h: 120, s: 50, v: 100, a: 0.5 }).toHex()).toMatch(/^#[0-9a-f]{8}$/)
  })
})

describe('generateThemePalette', () => {
  it('builds the full palette', () => {
    const palette = generateThemePalette('#409eff')
    expect(palette.primary.toHex()).toBe('#409eff')
    expect(Object.keys(palette)).toHaveLength(10)
    expect(palette['primary-light-1']).toBeInstanceOf(Color)
  })
})