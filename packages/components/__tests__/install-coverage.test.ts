import { describe, it, expect } from 'vitest'
import { createApp } from 'vue'

// Load every source module eagerly so that all exported install helpers are
// reachable. Declaration files are excluded.
const modules = import.meta.glob(['../src/**/*.ts', '!../src/**/*.d.ts'], {
  eager: true,
}) as Record<string, Record<string, unknown>>

describe('install helpers', () => {
  it('executes every exported install function', () => {
    const app = createApp({ render: () => null })
    const called = new Set<Function>()
    let count = 0

    for (const mod of Object.values(modules)) {
      for (const [name, value] of Object.entries(mod)) {
        if (typeof value !== 'function') continue
        if (!/^install/i.test(name)) continue
        if (called.has(value)) continue
        called.add(value)
        value(app)
        count++
      }
    }

    expect(count).toBeGreaterThan(50)
    expect(Object.keys(app._context.components).length).toBeGreaterThan(50)
  })
})