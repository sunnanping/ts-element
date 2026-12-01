import { resolve } from 'path'

export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: [],
  // 关键：让 Nuxt 正确解析 monorepo 内部包 —— 全部 alias 到 TS 源码
  vite: {
    resolve: {
      alias: {
        'ts-element': resolve(__dirname, '../../packages/main/src/index.ts'),
        '@ts-element/components': resolve(__dirname, '../../packages/components/src/index.ts'),
        '@ts-element/theme-chalk': resolve(__dirname, '../../packages/theme-chalk/src/index.ts'),
        '@ts-element/utils': resolve(__dirname, '../../packages/utils/src/index.ts'),
        '@ts-element/locale': resolve(__dirname, '../../packages/locale/src/index.ts'),
        '@ts-element/hooks': resolve(__dirname, '../../packages/hooks/src/index.ts'),
      },
    },
    ssr: {
      noExternal: [
        'ts-element',
        '@ts-element/components',
        '@ts-element/theme-chalk',
        '@ts-element/utils',
        '@ts-element/locale',
        '@ts-element/hooks',
      ],
    },
  },
})
