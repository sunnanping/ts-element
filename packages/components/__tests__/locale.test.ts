import { describe, it, expect, vi, afterEach } from 'vitest'
import { createApp } from 'vue'
import {
  installI18n,
  getLocale,
  setLocale,
  getCurrentLang,
  registerLocale,
  useLocale,
  zhCn,
  en,
  ja,
  ko,
  fr,
  de,
  es,
  ru,
  localeContext,
} from '@ts-element-ui/locale'

afterEach(() => {
  // restore the default locale between tests
  setLocale('zh-cn')
  vi.restoreAllMocks()
})

describe('locale packages', () => {
  it('exports every built-in language pack', () => {
    expect(zhCn.name).toBe('zh-cn')
    expect(en.name).toBe('en')
    expect(ja.name).toBe('ja')
    expect(ko.name).toBe('ko')
    expect(fr.name).toBe('fr')
    expect(de.name).toBe('de')
    expect(es.name).toBe('es')
    expect(ru.name).toBe('ru')
  })

  it('getLocale is case-insensitive and falls back', () => {
    expect(getLocale('EN')).toBe(en)
    expect(getLocale('unknown-lang')).toBe(zhCn)
  })

  it('installI18n switches the active language', () => {
    const app = createApp({ render: () => null })
    installI18n(app)
    expect(getCurrentLang()).toBe('zh-cn')

    installI18n(app, 'ja')
    expect(getCurrentLang()).toBe('ja')
    expect(getLocale('ja')).toBe(ja)
  })

  it('setLocale switches, registers custom packs and warns on unknown', () => {
    setLocale('fr')
    expect(getCurrentLang()).toBe('fr')

    const custom = { name: 'xx', hello: 'hi' }
    setLocale('xx', custom)
    expect(getCurrentLang()).toBe('xx')
    expect(getLocale('xx')).toBe(custom)

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    setLocale('nope')
    expect(warn).toHaveBeenCalled()
    expect(getCurrentLang()).toBe('xx')
  })

  it('registerLocale adds packs without switching', () => {
    registerLocale('custom', { name: 'custom', hello: 'yo' })
    expect(getLocale('custom')).toMatchObject({ hello: 'yo' })
    expect(getCurrentLang()).toBe('zh-cn')
  })

  it('useLocale resolves nested keys and interpolates params', () => {
    const app = createApp({ render: () => null })
    const { locale, lang, t } = app.runWithContext(() => useLocale())
    expect(locale).toMatchObject({ name: 'zh-cn' })
    expect(lang).toBe('zh-cn')

    expect(t('confirm')).toBe('确定')
    expect(t('button.text')).toBe('按钮')
    expect(t('missing.key')).toBe('missing.key')
    expect(t('button')).toBe('button') // non-string value
    expect(t('pagination.total', { total: 10 })).toBe('共 10 条')
    expect(t('pagination.total', {})).toBe('共 {total} 条')
  })

  it('useLocale reads a provided context', () => {
    const app = createApp({ render: () => null })
    installI18n(app, 'en')
    const ctx = app.runWithContext(() => useLocale())
    expect(ctx.lang).toBe('en')
    expect(ctx.t('confirm')).toBe('OK')
  })

  it('exposes the reactive default context', () => {
    expect(localeContext).toBeTruthy()
  })
})