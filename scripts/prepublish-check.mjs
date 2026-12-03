#!/usr/bin/env node
/**
 * 发布前自检：确保 6 个包都可以被正确发布。
 *
 * 检查项：
 *   - 每个包 dist/ 存在且非空
 *   - dist/index.d.ts 存在（theme-chalk 除外）
 *   - 每个包 files 字段包含 "dist"
 *   - 全仓库版本号一致（根 + 6 个子包）
 *   - 关键元数据存在（license / repository / files / publishConfig）
 *
 * 用法：
 *   node scripts/prepublish-check.mjs
 */
import { readFile } from 'node:fs/promises'
import { existsSync, statSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')

const PACKAGES = ['utils', 'hooks', 'locale', 'theme-chalk', 'components', 'main']
const NO_DTS = new Set(['theme-chalk'])

let failures = 0
let passes = 0

function pass(msg) {
  passes++
  console.log(`  PASS  ${msg}`)
}

function fail(msg) {
  failures++
  console.log(`  FAIL  ${msg}`)
}

function check(condition, okMsg, failMsg) {
  if (condition) pass(okMsg)
  else fail(failMsg)
}

/** 递归统计目录内文件数量 */
function countFiles(dir) {
  let count = 0
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const full = join(d, name)
      if (statSync(full).isDirectory()) walk(full)
      else count++
    }
  }
  walk(dir)
  return count
}

async function main() {
  console.log('[prepublish-check] 开始检查包发布就绪状态\n')

  // ---- 版本一致性 ----
  console.log('版本一致性')
  const versions = new Map()

  const rootPkg = JSON.parse(await readFile(join(rootDir, 'package.json'), 'utf8'))
  versions.set('root', rootPkg.version)

  const pkgJsons = new Map()
  for (const name of PACKAGES) {
    const file = join(rootDir, 'packages', name, 'package.json')
    if (!existsSync(file)) {
      fail(`packages/${name}/package.json 不存在`)
      continue
    }
    const pkg = JSON.parse(await readFile(file, 'utf8'))
    pkgJsons.set(name, pkg)
    versions.set(name, pkg.version)
  }

  const uniqueVersions = new Set(versions.values())
  if (uniqueVersions.size === 1) {
    pass(`所有包版本一致: ${[...uniqueVersions][0]}`)
  } else {
    fail(
      `版本不一致: ${[...versions.entries()].map(([k, v]) => `${k}=${v}`).join(', ')}`
    )
  }

  // ---- 逐包检查 ----
  for (const name of PACKAGES) {
    console.log(`\npackages/${name}`)
    const pkg = pkgJsons.get(name)
    if (!pkg) {
      fail('package.json 缺失，跳过')
      continue
    }

    const pkgDir = join(rootDir, 'packages', name)
    const distDir = join(pkgDir, 'dist')

    // dist 存在且非空
    if (existsSync(distDir) && statSync(distDir).isDirectory()) {
      const fileCount = countFiles(distDir)
      check(fileCount > 0, `dist/ 存在且非空（${fileCount} 个文件）`, 'dist/ 存在但为空')
    } else {
      fail('dist/ 不存在（请先执行 npm run build）')
    }

    // index.d.ts（theme-chalk 除外）
    if (NO_DTS.has(name)) {
      pass('dist/index.d.ts 检查已跳过（theme-chalk 只发布 CSS）')
    } else {
      const dts = join(distDir, 'index.d.ts')
      check(existsSync(dts) && statSync(dts).isFile(), 'dist/index.d.ts 存在', 'dist/index.d.ts 缺失')
    }

    // files 字段包含 dist
    const files = Array.isArray(pkg.files) ? pkg.files : []
    check(
      files.includes('dist'),
      `files 包含 "dist"（${JSON.stringify(files)}）`,
      `files 未包含 "dist"（当前: ${JSON.stringify(files)}）`
    )

    // theme-chalk 额外要求 dist/components 被覆盖
    if (name === 'theme-chalk') {
      const perComponent = join(distDir, 'components')
      check(
        existsSync(perComponent),
        'dist/components/ 存在（单组件 CSS）',
        'dist/components/ 不存在'
      )
    }

    // 关键元数据
    check(pkg.license === 'Apache-2.0', 'license = Apache-2.0', `license 缺失或非 Apache-2.0（当前: ${pkg.license}）`)
    check(
      !!pkg.repository && pkg.repository.type === 'git' && !!pkg.repository.url,
      'repository 已配置',
      'repository 缺失'
    )
    check(
      !!pkg.publishConfig && pkg.publishConfig.access === 'public',
      'publishConfig.access = public',
      'publishConfig.access 缺失或非 public'
    )
    check(
      !!pkg.engines && !!pkg.engines.node,
      `engines.node = ${pkg.engines?.node ?? '缺失'}`,
      'engines.node 缺失'
    )
  }

  // ---- 汇总 ----
  console.log('\n' + '='.repeat(48))
  if (failures === 0) {
    console.log(`[prepublish-check] PASS — ${passes} 项检查全部通过，可以发布。`)
    console.log('='.repeat(48))
  } else {
    console.log(`[prepublish-check] FAIL — ${failures} 项失败 / ${passes} 项通过。`)
    console.log('='.repeat(48))
    process.exit(1)
  }
}

main().catch((err) => {
  console.error('[prepublish-check] 运行失败:', err)
  process.exit(1)
})