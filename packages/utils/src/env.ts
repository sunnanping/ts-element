/**
 * SSR-safe 环境工具
 * 在 Vue SSR (Nuxt / Vite SSR) 中，`window` / `document` 不存在
 * 所有组件/工具在 setup 顶层访问 DOM API 前必须经过本模块守卫
 */

export const isClient = typeof window !== 'undefined'
export const isServer = !isClient

/**
 * 仅在浏览器端执行 fn，SSR 时返回 fallback
 * 用于 setup 顶层代码中需要安全调用 DOM API 的场景
 */
export function onClient<T>(fn: () => T, fallback?: T): T | undefined {
  if (isClient) {
    try {
      return fn()
    } catch {
      return fallback
    }
  }
  return fallback
}
