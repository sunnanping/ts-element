import DefaultTheme from 'vitepress/theme'
import DemoBlock from './components/DemoBlock.vue'
import { install } from 'ts-element-ui'
import '@ts-element-ui/theme-chalk/style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('DemoBlock', DemoBlock)
    // 全局注册全部 Ts* 组件，供 DemoBlock 插槽中的示例直接使用
    install(app)
  },
}