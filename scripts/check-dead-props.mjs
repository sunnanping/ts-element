#!/usr/bin/env node
/**
 * 死属性检查：找出组件中「声明了 props 但同文件内从未被引用」的属性。
 *
 * 扫描范围：packages/components/src/<component>/*.ts
 * 跳过：*.test.ts、*.d.ts、index.ts
 *
 * 用法：
 *   node scripts/check-dead-props.mjs            # 仅报告，退出码 0
 *   node scripts/check-dead-props.mjs --strict   # 存在死属性时退出码 1
 *
 * 误报可通过 scripts/dead-props-allowlist.json 忽略，格式：
 *   [{ "file": "tree/Tree.ts", "prop": "draggable", "reason": "..." }]
 * 文件不存在时自动跳过。
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const componentsDir = join(rootDir, 'packages', 'components', 'src')
const allowlistPath = join(__dirname, 'dead-props-allowlist.json')

const strict = process.argv.includes('--strict')

const SKIP_FILES = /(\.test\.ts|\.d\.ts|\.spec\.ts)$|^index\.ts$/

/** 跳过字符串字面量 / 模板字符串，返回结束引号的下标 */
function skipString(src, start) {
  const quote = src[start]
  let i = start + 1
  while (i < src.length) {
    if (src[i] === '\\') {
      i += 2
      continue
    }
    if (src[i] === quote) return i
    i++
  }
  return src.length - 1
}

/** 从 '{' 开始配对，返回 '}' 的下标；跳过字符串与注释 */
function findBlockEnd(src, start) {
  let depth = 0
  for (let i = start; i < src.length; i++) {
    const c = src[i]
    if (c === '"' || c === "'" || c === '`') {
      i = skipString(src, i)
    } else if (c === '/' && src[i + 1] === '/') {
      const end = src.indexOf('\n', i)
      i = end < 0 ? src.length : end
    } else if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2)
      i = end < 0 ? src.length : end + 1
    } else if (c === '{') {
      depth++
    } else if (c === '}') {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

/**
 * 提取对象字面量的顶层属性名。
 * 仅接受 `name:` 形式的键，忽略嵌套对象内部的键与展开运算符。
 */
function extractTopLevelKeys(src, openBrace, closeBrace) {
  const keys = []
  let depth = 0
  let i = openBrace + 1
  // 记录当前位置之前最近的非空白字符，用于判断是否处于「键的起始位置」
  let prevMeaningful = '{'

  while (i < closeBrace) {
    const c = src[i]

    if (c === '"' || c === "'" || c === '`') {
      const end = skipString(src, i)
      // 引号字符串作为顶层键：'foo': ...
      if (depth === 0 && prevMeaningful === '{' ) {
        const name = src.slice(i + 1, end)
        let j = end + 1
        while (j < closeBrace && /\s/.test(src[j])) j++
        if (src[j] === ':') keys.push(name)
      }
      prevMeaningful = src[end] || c
      i = end + 1
      continue
    }

    if (c === '/' && src[i + 1] === '/') {
      const end = src.indexOf('\n', i)
      i = end < 0 ? closeBrace : end
      continue
    }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2)
      i = end < 0 ? closeBrace : end + 2
      continue
    }

    if (c === '{' || c === '[' || c === '(') {
      depth++
      prevMeaningful = c
      i++
      continue
    }
    if (c === '}' || c === ']' || c === ')') {
      depth--
      prevMeaningful = c
      i++
      continue
    }

    if (depth === 0 && (prevMeaningful === '{' || prevMeaningful === ',')) {
      const m = /^[A-Za-z_$][\w$]*/.exec(src.slice(i, i + 200))
      if (m) {
        const name = m[0]
        let j = i + name.length
        while (j < closeBrace && /\s/.test(src[j])) j++
        if (src[j] === ':') keys.push(name)
        prevMeaningful = src[j - 1] || name
        i = j
        continue
      }
    }

    if (!/\s/.test(c)) prevMeaningful = c
    i++
  }

  return keys
}

/** 收集文件中的 props 对象块：[{ start, end, name }] */
function findPropsBlocks(src) {
  const blocks = []

  // 1) 具名 props 对象：export const xxxProps = { ... }
  const namedRe = /\bconst\s+([A-Za-z_$][\w$]*Props)\s*(?::[^=]+)?=\s*\{/g
  let m
  while ((m = namedRe.exec(src))) {
    const openBrace = m.index + m[0].length - 1
    const closeBrace = findBlockEnd(src, openBrace)
    if (closeBrace > openBrace) {
      blocks.push({ start: openBrace, end: closeBrace, name: m[1], kind: 'object' })
    }
  }

  // 2) 内联组件选项：defineComponent({ props: { ... } })
  const inlineRe = /\bprops\s*:\s*\{/g
  while ((m = inlineRe.exec(src))) {
    const openBrace = m.index + m[0].length - 1
    if (blocks.some((b) => openBrace > b.start && openBrace < b.end)) continue

    const before = src.slice(0, m.index)
    const lastDefine = before.lastIndexOf('defineComponent(')
    if (lastDefine < 0) continue
    // 排除 setup 内部创建的普通对象（如 provide 的 ctx）
    const lastSetup = before.lastIndexOf('setup(')
    if (lastSetup > lastDefine) continue

    const closeBrace = findBlockEnd(src, openBrace)
    if (closeBrace > openBrace) {
      blocks.push({ start: openBrace, end: closeBrace, name: 'props', kind: 'inline' })
    }
  }

  return blocks.sort((a, b) => a.start - b.start)
}

/** 判断属性名在代码中是否被引用 */
function isUsed(sourceWithoutDefs, name) {
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

  // props.name / props?.name
  if (new RegExp(`\\bprops\\s*\\??\\.\\s*${esc}\\b`).test(sourceWithoutDefs)) return true

  // props['name'] / props["name"]
  if (new RegExp(`\\bprops\\s*\\[\\s*['"]${esc}['"]\\s*\\]`).test(sourceWithoutDefs)) return true

  // 解构：const { name } = props / = toRefs(props)
  if (new RegExp(`\\{[^{}]*\\b${esc}\\b[^{}]*\\}\\s*=\\s*(?:toRefs\\(\\s*)?props\\b`, 's').test(sourceWithoutDefs)) return true

  // 字符串字面量引用（例如透传、配置映射）
  if (new RegExp(`['"]${esc}['"]`).test(sourceWithoutDefs)) return true

  // 其它作为标识符出现的位置（局部计算、上下文透传等）
  if (new RegExp(`\\b${esc}\\b`).test(sourceWithoutDefs)) return true

  return false
}

function loadAllowlist() {
  if (!existsSync(allowlistPath)) return []
  try {
    const data = JSON.parse(readFileSync(allowlistPath, 'utf8'))
    return Array.isArray(data) ? data : []
  } catch (err) {
    console.warn(`[dead-props] 无法解析 allowlist：${err.message}`)
    return []
  }
}

function main() {
  const allowlist = loadAllowlist()
  const allowSet = new Set(allowlist.map((e) => `${e.file}::${e.prop}`))

  const rows = []
  const dirs = readdirSync(componentsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()

  for (const dir of dirs) {
    const fullDir = join(componentsDir, dir)
    const files = readdirSync(fullDir).filter(
      (f) => f.endsWith('.ts') && !SKIP_FILES.test(f)
    )

    for (const file of files) {
      const rel = `${dir}/${file}`
      const source = readFileSync(join(fullDir, file), 'utf8')
      const blocks = findPropsBlocks(source)
      if (!blocks.length) continue

      // 从源码中抹掉 props 定义块，避免把定义本身算作引用
      let withoutDefs = source
      for (const b of [...blocks].sort((a, c) => c.start - a.start)) {
        withoutDefs =
          withoutDefs.slice(0, b.start + 1) +
          ' '.repeat(b.end - b.start - 1) +
          withoutDefs.slice(b.end)
      }

      const seen = new Set()
      for (const block of blocks) {
        const keys = extractTopLevelKeys(source, block.start, block.end)
        for (const key of keys) {
          if (seen.has(key)) continue
          seen.add(key)
          const used = isUsed(withoutDefs, key)
          const id = `${rel}::${key}`
          const allowed = !used && allowSet.has(id)
          rows.push({ file: rel, prop: key, used: used || allowed, allowed })
        }
      }
    }
  }

  const widthFile = Math.max(4, ...rows.map((r) => r.file.length))
  const widthProp = Math.max(4, ...rows.map((r) => r.prop.length))
  console.log(`${'FILE'.padEnd(widthFile)}  ${'PROP'.padEnd(widthProp)}  STATUS`)
  console.log(`${'-'.repeat(widthFile)}  ${'-'.repeat(widthProp)}  ------`)
  for (const r of rows) {
    const status = r.used ? 'used' : 'dead'
    const suffix = r.allowed ? ' (allowlisted)' : ''
    console.log(`${r.file.padEnd(widthFile)}  ${r.prop.padEnd(widthProp)}  ${status}${suffix}`)
  }

  const dead = rows.filter((r) => !r.used)
  console.log(`\n[dead-props] 共扫描 ${rows.length} 个属性，死属性 ${dead.length} 个`)
  if (dead.length) {
    for (const d of dead) console.log(`  - ${d.file} :: ${d.prop}`)
  }

  if (strict && dead.length) {
    process.exitCode = 1
  }
}

main()