import { inject, reactive, type App, type InjectionKey } from 'vue'
import zhCn from './lang/zh-cn'
import en from './lang/en'
import ja from './lang/ja'
import ko from './lang/ko'
import fr from './lang/fr'
import de from './lang/de'
import es from './lang/es'
import ru from './lang/ru'

export type Locale = Record<string, string | Record<string, unknown>>

interface LocaleContext {
  locale: Locale
  lang: string
}

const LocaleKey: InjectionKey<LocaleContext> = Symbol('TSElementLocale')

// 所有注册的语言包（内置 + 用户自定义）
const messages: Record<string, Locale> = {
  'zh-cn': zhCn as unknown as Locale,
  en: en as unknown as Locale,
  ja: ja as unknown as Locale,
  ko: ko as unknown as Locale,
  fr: fr as unknown as Locale,
  de: de as unknown as Locale,
  es: es as unknown as Locale,
  ru: ru as unknown as Locale,
}

const defaultContext: LocaleContext = reactive({
  locale: messages['zh-cn'],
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
  return messages[lang.toLowerCase()] ?? messages['zh-cn']
}

/**
 * 运行时切换语言 / 注入自定义语言包
 * @param lang 语言标识，如 'zh-cn' / 'en' / 'ja'
 * @param msgs 可选：自定义语言包。传入即注册并切换，不传则仅切换到已注册的语言
 */
export function setLocale(lang: string, msgs?: Locale) {
  if (msgs) {
    messages[lang.toLowerCase()] = msgs
  }
  const target = messages[lang.toLowerCase()]
  if (target) {
    defaultContext.locale = target
    defaultContext.lang = lang.toLowerCase()
  } else {
    // 未找到目标语言包，保留当前语言并打印警告（不抛错）
    console.warn(`[TSElement] setLocale: unknown locale "${lang}", falling back to default`)
  }
}

/**
 * 获取当前运行时语言标识
 */
export function getCurrentLang(): string {
  return defaultContext.lang
}

/**
 * 注册自定义语言包（不切换当前语言）
 */
export function registerLocale(lang: string, msgs: Locale) {
  messages[lang.toLowerCase()] = msgs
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

export { zhCn, en, ja, ko, fr, de, es, ru }
export const localeContext = defaultContext
