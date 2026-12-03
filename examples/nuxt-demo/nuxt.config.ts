import { resolve } from 'path'

export default defineNuxtConfig({
  devtools: { enabled: true },

  // 方式一（推荐）：使用 TSElement Nuxt module 自动注册全部 Ts* 组件、
  // 引入样式，并注册 v-loading / v-infinite-scroll 指令。
  modules: ['ts-element-ui/nuxt'],
  tsElement: {
    importStyle: true,
    directives: true,
  },

  // 方式二（对比）：手动 alias 到 monorepo 源码，逐个解析内部包。
  // vite: {
  //   resolve: {
  //     alias: {
  //       'ts-element-ui': resolve(__dirname, '../../packages/main/src/index.ts'),
  //       '@ts-element-ui/components': resolve(__dirname, '../../packages/components/src/index.ts'),
  //       '@ts-element-ui/theme-chalk': resolve(__dirname, '../../packages/theme-chalk/src/index.ts'),
  //       '@ts-element-ui/utils': resolve(__dirname, '../../packages/utils/src/index.ts'),
  //       '@ts-element-ui/locale': resolve(__dirname, '../../packages/locale/src/index.ts'),
  //       '@ts-element-ui/hooks': resolve(__dirname, '../../packages/hooks/src/index.ts'),
  //     },
  //   },
  //   ssr: {
  //     noExternal: [
  //       'ts-element-ui',
  //       '@ts-element-ui/components',
  //       '@ts-element-ui/theme-chalk',
  //       '@ts-element-ui/utils',
  //       '@ts-element-ui/locale',
  //       '@ts-element-ui/hooks',
  //     ],
  //   },
  // },
})