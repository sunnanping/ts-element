import { inject, reactive, type App, type InjectionKey } from 'vue'
import zhCn from './lang/zh-cn'
import en from './lang/en'

export type Locale = Record<string, string | Record<string, unknown>>

interface LocaleContext {
  locale: Locale
  lang: string
}

const LocaleKey: InjectionKey<LocaleContext> = Symbol('TSElementLocale')

const defaultContext: LocaleContext = reactive({
  locale: zhCn,
  lang: 'zh-cn',
})

/**
 * 国际化安装
 */
export function installI18n(app: App, lang: string = 'zh-cn') {
  const locale = getLocale(lang)
  defaultContext.locale = locale
  defaultContext.lang = lang
  app.provide(LocaleKey, defaultContext)
}

/**
 * 获取语言包
 */
export function getLocale(lang: string): Locale {
  const locales: Record<string, Locale> = {
    'zh-cn': zhCn,
    en,
  }
  return locales[lang.toLowerCase()] ?? zhCn
}

/**
 * 运行时切换语言
 */
export function setLocale(lang: string) {
  defaultContext.locale = getLocale(lang)
  defaultContext.lang = lang
}

/**
 * 组合式 API: 使用国际化
 */
export function useLocale() {
  const ctx = inject(LocaleKey, defaultContext)

  const t = (key: string, params?: Record<string, unknown>): string => {
    const keys = key.split('.')
    let value: unknown = ctx.locale

    for (const k of keys) {
      if (value && typeof value === 'object' && k in (value as Record<string, unknown>)) {
        value = (value as Record<string, unknown>)[k]
      } else {
        return key
      }
    }

    if (typeof value !== 'string') return key

    if (params) {
      return value.replace(/\{(\w+)\}/g, (match, paramKey) => {
        return String(params[paramKey] ?? match)
      })
    }

    return value
  }

  return { locale: ctx.locale, lang: ctx.lang, t }
}

export { zhCn, en }
export const localeContext = defaultContext
