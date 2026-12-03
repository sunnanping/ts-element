import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@ts-element-ui/utils': resolve(__dirname, 'packages/utils/src/index.ts'),
      '@ts-element-ui/components': resolve(__dirname, 'packages/components/src/index.ts'),
      '@ts-element-ui/theme-chalk': resolve(__dirname, 'packages/theme-chalk/src/index.ts'),
      '@ts-element-ui/locale': resolve(__dirname, 'packages/locale/src/index.ts'),
      '@ts-element-ui/hooks': resolve(__dirname, 'packages/hooks/src/index.ts'),
      'ts-element-ui': resolve(__dirname, 'packages/main/src/index.ts'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "${resolve(__dirname, 'packages/theme-chalk/src/common/var.scss').replace(/\\/g, '/')}" as *;`,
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
      include: ['packages/*/src/**/*.ts'],
      exclude: [
        // 纯类型声明，无运行时代码
        '**/*.d.ts',
        // 测试代码本身
        '**/__tests__/**',
        // 文档站点 / 示例 / 构建脚本 / 端到端测试不属于库源码
        'packages/docs-site/**',
        'examples/**',
        'scripts/**',
        'e2e/**',
      ],
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    },
  },
})
