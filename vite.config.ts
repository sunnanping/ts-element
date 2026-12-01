import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@ts-element/utils': resolve(__dirname, 'packages/utils/src/index.ts'),
      '@ts-element/components': resolve(__dirname, 'packages/components/src/index.ts'),
      '@ts-element/theme-chalk': resolve(__dirname, 'packages/theme-chalk/src/index.ts'),
      '@ts-element/locale': resolve(__dirname, 'packages/locale/src/index.ts'),
      '@ts-element/hooks': resolve(__dirname, 'packages/hooks/src/index.ts'),
      'ts-element': resolve(__dirname, 'packages/main/src/index.ts'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@ts-element/theme-chalk/src/common/var.scss" as *;`,
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['packages/**/*.test.ts', 'packages/**/*.spec.ts'],
    testTimeout: 10000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['packages/components/src/**/*.ts'],
      exclude: ['**/*.d.ts', '**/__tests__/**'],
    },
  },
})
