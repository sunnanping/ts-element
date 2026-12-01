import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [vue(), dts({ rollupTypes: true })],
  resolve: {
    alias: {
      '@ts-element/utils': resolve(__dirname, '../utils/src/index.ts'),
      '@ts-element/theme-chalk': resolve(__dirname, '../theme-chalk/src/index.scss'),
      '@ts-element/locale': resolve(__dirname, '../locale/src/index.ts'),
      '@ts-element/hooks': resolve(__dirname, '../hooks/src/index.ts'),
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
      external: ['vue', '@ts-element/utils', '@ts-element/theme-chalk', '@ts-element/locale', '@ts-element/hooks'],
    },
  },
})
