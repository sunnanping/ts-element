import { describe, it, expect, vi, afterEach } from 'vitest'
import { createApp } from 'vue'
import { themes, applyTheme } from '@ts-element-ui/theme-chalk'
import TsElement, { TSElementResolver } from 'ts-element-ui'
import * as Main from 'ts-element-ui'

afterEach(() => {
  document.documentElement.removeAttribute('style')
  vi.restoreAllMocks()
})

describe('theme-chalk', () => {
  it('ships five presets', () => {
    expect(themes).toHaveLength(5)
    expect(themes.map(t => t.name)).toEqual(['element', 'ant', 'vuetify', 'tailwind', 'naive'])
  })

  it('applies a preset by name', () => {
    applyTheme('ant')
    expect(document.documentElement.style.getPropertyValue('--ts-color-primary')).toBe('#1677ff')
  })

  it('applies a preset object', () => {
    applyTheme({ name: 'x', label: 'X', vars: { '--ts-color-primary': '#abcdef' } })
    expect(document.documentElement.style.getPropertyValue('--ts-color-primary')).toBe('#abcdef')
  })

  it('ignores an unknown preset name', () => {
    applyTheme('missing')
    expect(document.documentElement.style.getPropertyValue('--ts-color-primary')).toBe('')
  })
})

describe('main entry', () => {
  it('re-exports components and hooks', () => {
    expect(Main.Button).toBeTruthy()
    expect(Main.useDialog).toBeTruthy()
    expect(Main.getLocale).toBeTruthy()
    expect(TsElement.install).toBeTypeOf('function')
  })

  it('installs on an app', () => {
    const app = createApp({ render: () => null })
    TsElement.install(app)
    expect(Object.keys(app._context.components).length).toBeGreaterThan(50)
  })
})

describe('TSElementResolver', () => {
  it('resolves known Ts* components', () => {
    const resolver = TSElementResolver()
    expect(resolver.type).toBe('component')
    expect(resolver.resolve!('TsButton')).toEqual({ name: 'Button', from: 'ts-element-ui' })
    expect(resolver.resolve!('TsConfigProvider')).toEqual({
      name: 'ConfigProvider',
      from: 'ts-element-ui',
    })
  })

  it('returns undefined for unknown names', () => {
    const resolver = TSElementResolver()
    expect(resolver.resolve!('TsUnknown')).toBeUndefined()
    expect(resolver.resolve!('Foo')).toBeUndefined()
  })
})