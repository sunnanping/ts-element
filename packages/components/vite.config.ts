import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import dts from 'vite-plugin-dts'

// 给 defineComponent 调用加 PURE 注解，使下游打包器能将未使用的组件从单 chunk 产物中摇掉
function pureDefineComponent(): Plugin {
  return {
    name: 'ts-element:pure-define-component',
    enforce: 'pre',
    transform(code, id) {
      if (!/[\\/]packages[\\/]components[\\/]src[\\/]/.test(id) || !id.endsWith('.ts')) return null
      if (!code.includes('defineComponent(')) return null
      return code.replace(/\bdefineComponent\(/g, '/* @__PURE__ */ defineComponent(')
    },
  }
}

export default defineConfig({
  plugins: [
    pureDefineComponent(),
    vue(),
    dts({
      outDir: 'dist',
      rollupTypes: false, // 多文件 d.ts，构建更快
      insertTypesEntry: true, // 自动生成入口 index.d.ts
    }),
  ],
  resolve: {
    alias: {
      '@ts-element-ui/utils': resolve(__dirname, '../utils/src/index.ts'),
      '@ts-element-ui/theme-chalk': resolve(__dirname, '../theme-chalk/src/index.scss'),
      '@ts-element-ui/locale': resolve(__dirname, '../locale/src/index.ts'),
      '@ts-element-ui/hooks': resolve(__dirname, '../hooks/src/index.ts'),
    },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'TsElementComponents',
      formats: ['es', 'cjs'],
      fileName: (format) => format === 'es' ? 'index.js' : 'index.cjs',
    },
    rollupOptions: {
      external: ['vue', '@ts-element-ui/utils', '@ts-element-ui/theme-chalk', '@ts-element-ui/locale', '@ts-element-ui/hooks'],
    },
  },
})
