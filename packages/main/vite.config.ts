import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    vue(),
    dts({ rollupTypes: true, outDir: 'dist' }),
  ],
  resolve: {
    alias: {
      '@ts-element/utils': resolve(__dirname, '../utils/src/index.ts'),
      '@ts-element/theme-chalk': resolve(__dirname, '../theme-chalk/src/index.scss'),
      '@ts-element/locale': resolve(__dirname, '../locale/src/index.ts'),
      '@ts-element/hooks': resolve(__dirname, '../hooks/src/index.ts'),
      '@ts-element/components': resolve(__dirname, '../components/src/index.ts'),
    },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'TsElement',
      formats: ['es', 'cjs'],
      fileName: (format) => format === 'es' ? 'index.js' : 'index.cjs',
    },
    rollupOptions: {
      external: [
        'vue',
        '@ts-element/utils',
        '@ts-element/theme-chalk',
        '@ts-element/locale',
        '@ts-element/hooks',
        '@ts-element/components',
      ],
      output: { globals: { vue: 'Vue' } },
    },
    sourcemap: false,
  },
})
