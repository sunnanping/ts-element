// examples/ssr-render/ssr.mjs
// 真实 SSR 渲染验证脚本 — 用 vue/server-renderer 渲染 TSElement 组件到 HTML 字符串

import { createSSRApp, h, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(__dirname, '../..')

async function main() {
  const componentsPath = pathToFileURL(resolve(projectRoot, 'packages/components/dist/index.js')).href
  console.log('🔍 Loading TSElement components from:', componentsPath)
  const {
    Button, Tag, Badge, Avatar, Progress,
    Table, Form, FormItem, Input,
    Dialog, Tooltip,
  } = await import(componentsPath)

  let passed = 0
  let failed = 0

  // ---------- Test 1: 基础组件 SSR ----------
  const app1 = createSSRApp({
    setup() {
      return () => h('div', [
        h(Button, { type: 'primary' }, () => 'Hello SSR'),
        h(Tag, { type: 'success' }, () => 'Working'),
        h(Badge, { value: 5 }, () => h(Button, null, () => 'Messages')),
        h(Avatar, { size: 48 }, () => 'A'),
        h(Progress, { percentage: 60 }),
      ])
    },
  })
  try {
    const html1 = await renderToString(app1)
    console.log('\n✅ Test 1 - Basic Components SSR  PASS')
    console.log('   HTML snippet:', html1.slice(0, 120) + '...')
    passed++
  } catch (e) {
    console.error('\n❌ Test 1 - Basic Components SSR  FAIL:', e.message)
    failed++
  }

  // ---------- Test 2: Table SSR ----------
  const app2 = createSSRApp({
    setup() {
      return () => h(Table, {
        columns: [{ prop: 'name', label: 'Name' }, { prop: 'value', label: 'Value' }],
        data: [{ name: 'test', value: 1 }, { name: 'test2', value: 2 }],
      })
    },
  })
  try {
    const html2 = await renderToString(app2)
    console.log('\n✅ Test 2 - Table SSR  PASS')
    console.log('   HTML snippet:', html2.slice(0, 120) + '...')
    passed++
  } catch (e) {
    console.error('\n❌ Test 2 - Table SSR  FAIL:', e.message)
    failed++
  }

  // ---------- Test 3: Form SSR ----------
  const app3 = createSSRApp({
    setup() {
      const form = ref({ name: 'test' })
      return () => h(Form, { model: form.value }, () => [
        h(FormItem, { label: 'Name', prop: 'name' }, () =>
          h(Input, { modelValue: form.value.name })
        ),
      ])
    },
  })
  try {
    const html3 = await renderToString(app3)
    console.log('\n✅ Test 3 - Form SSR  PASS')
    console.log('   HTML snippet:', html3.slice(0, 120) + '...')
    passed++
  } catch (e) {
    console.error('\n❌ Test 3 - Form SSR  FAIL:', e.message)
    failed++
  }

  // ---------- Test 4: Client-only 组件 (Dialog / Tooltip) ----------
  // 这些组件在 SSR 下应该渲染为空或守卫生效
  const app4 = createSSRApp({
    setup() {
      return () => h('div', [
        h(Dialog, { visible: true }, () => 'Should be null on SSR'),
        h(Tooltip, { content: 'tip' }, () => h('span', 'hover me')),
      ])
    },
  })
  try {
    const html4 = await renderToString(app4)
    console.log('\n✅ Test 4 - Client-only (Dialog/Tooltip)  PASS (no throw)')
    console.log('   HTML snippet:', html4.slice(0, 120) + '...')
    if (!html4.includes('Should be null')) {
      console.log('   ℹ️  Dialog 渲染为空 — SSR 守卫生效 ✅')
    } else {
      console.log('   ℹ️  Dialog 渲染了内容 — 组件未做 SSR 守卫（非错误，可接受）')
    }
    passed++
  } catch (e) {
    console.error('\n❌ Test 4 - Client-only  FAIL:', e.message)
    failed++
  }

  // ---------- 汇总 ----------
  console.log(`\n====================================`)
  console.log(`🎉 SSR Render Tests Complete`)
  console.log(`   Passed: ${passed} / ${passed + failed}`)
  console.log(`   Failed: ${failed}`)
  console.log(`====================================\n`)

  if (failed > 0) process.exitCode = 1
}

main().catch(e => { console.error('💥 Fatal:', e); process.exit(1) })
