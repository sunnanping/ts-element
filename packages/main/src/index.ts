// 主入口：统一 re-export components + hooks + locale
// utils 不作为对外 re-export（与 components.Color 冲突），用户可直接 import { ... } from '@ts-element-ui/utils'
export * from '@ts-element-ui/components'
export { default } from '@ts-element-ui/components'
export * from '@ts-element-ui/hooks'
export * from '@ts-element-ui/locale'
// CSS 导入（sideEffects: true）
import '@ts-element-ui/theme-chalk'

// 主题预设包
export { themes, applyTheme } from '@ts-element-ui/theme-chalk'
export type { ThemePreset } from '@ts-element-ui/theme-chalk'

// unplugin-vue-components resolver
export { TSElementResolver } from './resolver'
