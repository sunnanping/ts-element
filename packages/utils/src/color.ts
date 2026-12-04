/**
 * 自研颜色工具 - 替代 @ctrl/tinycolor
 * 支持 HEX / RGB / HSL / HSV 互转、透明度、主题色计算
 */

export interface RGB {
  r: number
  g: number
  b: number
  a?: number
}

export interface HSL {
  h: number
  s: number
  l: number
  a?: number
}

export interface HSV {
  h: number
  s: number
  v: number
  a?: number
}

const HEX_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/
const RGB_REGEX = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/i
const HSL_REGEX = /^hsla?\((\d+),\s*([\d.]+)%,\s*([\d.]+)%(?:,\s*([\d.]+))?\)$/i

export class Color {
  private rgb: RGB

  constructor(input: string | RGB | HSL | HSV) {
    this.rgb = parseInput(input)
  }

  // ========== 输出方法 ==========

  toHex(alpha = true): string {
    const { r, g, b, a = 1 } = this.rgb
    const hex = [r, g, b]
      .map(v => v.toString(16).padStart(2, '0'))
      .join('')
    if (alpha && a < 1) {
      const aHex = Math.round(a * 255).toString(16).padStart(2, '0')
      return `#${hex}${aHex}`
    }
    return `#${hex}`
  }

  toRgb(): string {
    const { r, g, b, a } = this.rgb
    if (a !== undefined && a < 1) {
      return `rgba(${r}, ${g}, ${b}, ${a})`
    }
    return `rgb(${r}, ${g}, ${b})`
  }

  toHsl(): string {
    const hsl = rgbToHsl(this.rgb)
    const { h, s, l, a } = hsl
    if (a !== undefined && a < 1) {
      return `hsla(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%, ${a})`
    }
    return `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`
  }

  toHsv(): HSV {
    return rgbToHsv(this.rgb)
  }

  // ========== 操作方法 ==========

  /** 变亮 */
  lighten(amount = 0.1): Color {
    const hsl = rgbToHsl(this.rgb)
    hsl.l = clamp(hsl.l + amount * 100, 0, 100)
    return new Color(hslToRgb(hsl))
  }

  /** 变暗 */
  darken(amount = 0.1): Color {
    const hsl = rgbToHsl(this.rgb)
    hsl.l = clamp(hsl.l - amount * 100, 0, 100)
    return new Color(hslToRgb(hsl))
  }

  /** 增加饱和度 */
  saturate(amount = 0.1): Color {
    const hsl = rgbToHsl(this.rgb)
    hsl.s = clamp(hsl.s + amount * 100, 0, 100)
    return new Color(hslToRgb(hsl))
  }

  /** 减少饱和度 */
  desaturate(amount = 0.1): Color {
    const hsl = rgbToHsl(this.rgb)
    hsl.s = clamp(hsl.s - amount * 100, 0, 100)
    return new Color(hslToRgb(hsl))
  }

  /** 设置透明度 */
  alpha(a: number): Color {
    return new Color({ ...this.rgb, a: clamp(a, 0, 1) })
  }

  /** 混合颜色 */
  mix(other: Color | string, weight = 0.5): Color {
    const o = typeof other === 'string' ? new Color(other) : other
    const w = clamp(weight, 0, 1)
    const wComplement = 1 - w
    return new Color({
      r: Math.round(this.rgb.r * w + o.rgb.r * wComplement),
      g: Math.round(this.rgb.g * w + o.rgb.g * wComplement),
      b: Math.round(this.rgb.b * w + o.rgb.b * wComplement),
      a: this.rgb.a !== undefined || o.rgb.a !== undefined
        ? (this.rgb.a ?? 1) * w + (o.rgb.a ?? 1) * wComplement
        : undefined,
    })
  }

  /** 判断是否深色 */
  isDark(): boolean {
    const { r, g, b } = this.rgb
    // YIQ 亮度公式
    const yiq = (r * 299 + g * 587 + b * 114) / 1000
    return yiq < 128
  }

  /** 获取 HEX 值（CSS 变量格式） */
  toString(): string {
    return this.toHex()
  }

  /** 获取原始 RGB 值 */
  raw(): RGB {
    return { ...this.rgb }
  }
}

// ========== 解析函数 ==========

function parseInput(input: string | RGB | HSL | HSV): RGB {
  if (typeof input === 'object') {
    if ('r' in input) return clampRgb(input as RGB)
    if ('h' in input && 'l' in input) return clampRgb(hslToRgb(input as HSL))
    if ('h' in input && 'v' in input) return clampRgb(hsvToRgb(input as HSV))
  }

  if (typeof input === 'string') {
    return clampRgb(parseColorString(input))
  }

  throw new Error('Invalid color input')
}

function parseColorString(str: string): RGB {
  str = str.trim().toLowerCase()

  // HEX
  if (HEX_REGEX.test(str)) {
    return hexToRgb(str)
  }

  // RGB/RGBA
  const rgbMatch = str.match(RGB_REGEX)
  if (rgbMatch) {
    return {
      r: parseInt(rgbMatch[1]),
      g: parseInt(rgbMatch[2]),
      b: parseInt(rgbMatch[3]),
      a: rgbMatch[4] ? parseFloat(rgbMatch[4]) : undefined,
    }
  }

  // HSL/HSLA
  const hslMatch = str.match(HSL_REGEX)
  if (hslMatch) {
    const hsl: HSL = {
      h: parseFloat(hslMatch[1]),
      s: parseFloat(hslMatch[2]),
      l: parseFloat(hslMatch[3]),
      a: hslMatch[4] ? parseFloat(hslMatch[4]) : undefined,
    }
    return hslToRgb(hsl)
  }

  throw new Error(`Cannot parse color: ${str}`)
}

function hexToRgb(hex: string): RGB {
  hex = hex.replace('#', '')
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('')
  }
  if (hex.length === 8) {
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: parseInt(hex.slice(6, 8), 16) / 255,
    }
  }
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  }
}

function clampRgb(rgb: RGB): RGB {
  return {
    r: clamp(rgb.r, 0, 255),
    g: clamp(rgb.g, 0, 255),
    b: clamp(rgb.b, 0, 255),
    a: rgb.a !== undefined ? clamp(rgb.a, 0, 1) : undefined,
  }
}

// ========== 颜色空间转换 ==========

function rgbToHsl({ r, g, b, a }: RGB): HSL {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const d = max - min
  let h = 0, s = 0
  const l = (max + min) / 2

  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }

  const result: HSL = { h: h * 360, s: s * 100, l: l * 100 }
  if (a !== undefined) result.a = a
  return result
}

function rgbToHsv({ r, g, b, a }: RGB): HSV {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0

  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
    else if (max === g) h = ((b - r) / d + 2) / 6
    else h = ((r - g) / d + 4) / 6
  }

  const result: HSV = {
    h: h * 360,
    s: max === 0 ? 0 : (d / max) * 100,
    v: max * 100,
  }
  if (a !== undefined) result.a = a
  return result
}

function hslToRgb({ h, s, l, a }: HSL): RGB {
  h /= 360; s /= 100; l /= 100
  let r = 0, g = 0, b = 0

  if (s !== 0) {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  } else {
    r = g = b = l
  }

  const result: RGB = { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) }
  if (a !== undefined) result.a = a
  return result
}

function hsvToRgb({ h, s, v, a }: HSV): RGB {
  s /= 100; v /= 100
  const c = v * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v - c

  let r = 0, g = 0, b = 0
  if (h < 60) { r = c; g = x }
  else if (h < 120) { r = x; g = c }
  else if (h < 180) { g = c; b = x }
  else if (h < 240) { g = x; b = c }
  else if (h < 300) { r = x; b = c }
  else { r = c; b = x }

  const result: RGB = {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  }
  if (a !== undefined) result.a = a
  return result
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max)
}

// ========== 主题色生成 ==========

/**
 * 根据主色生成主题色阶（类似 Element Plus 的 light-1 ~ light-9, dark-1 ~ dark-3）
 */
export function generateThemePalette(primary: string): Record<string, Color> {
  const base = new Color(primary)
  return {
    primary: base,
    'primary-light-1': base.lighten(0.9),
    'primary-light-2': base.lighten(0.7),
    'primary-light-3': base.lighten(0.5),
    'primary-light-4': base.lighten(0.3),
    'primary-light-5': base.lighten(0.1),
    'primary-light-6': base,
    'primary-light-7': base.darken(0.05),
    'primary-light-8': base.darken(0.15),
    'primary-light-9': base.darken(0.2),
  }
}
