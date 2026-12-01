// 主入口：统一 re-export components + hooks + locale
// utils 不作为对外 re-export（与 components.Color 冲突），用户可直接 import { ... } from '@ts-element/utils'
export * from '@ts-element/components'
export * from '@ts-element/hooks'
export * from '@ts-element/locale'
// CSS 导入（sideEffects: true）
import '@ts-element/theme-chalk'
