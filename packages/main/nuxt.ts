// TSElement Nuxt 3 module
import { defineNuxtModule, addPlugin, createResolver } from '@nuxt/kit'

export default defineNuxtModule({
  meta: {
    name: 'ts-element-ui',
    configKey: 'tsElement',
  },
  defaults: {
    // 是否自动导入样式
    importStyle: true,
    // 是否注册 v-loading / v-infinite-scroll 指令
    directives: true,
  },
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)

    // 1. 注入 TS 插件：app.use(TSElement) + 指令注册
    addPlugin(resolver.resolve('./runtime/plugin'))

    // 2. 注入 CSS
    if (options.importStyle) {
      nuxt.options.css.push('@ts-element-ui/theme-chalk/style.css')
    }
  },
})