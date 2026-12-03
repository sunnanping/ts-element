#!/usr/bin/env node
/**
 * 统一修改 monorepo 内所有包的版本号。
 *
 * 用法：
 *   node scripts/bump-version.mjs 1.0.0
 *
 * 行为：
 *   - 修改根 package.json 以及 packages/* 下 6 个子包的 version 字段
 *   - 同步更新子包之间对 @ts-element-ui/* 的依赖版本（写成 ^<newVersion>）
 *   - 打印每个包的 before -> after
 *   - 不执行 git commit
 */
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')

const PACKAGES = ['utils', 'hooks', 'locale', 'theme-chalk', 'components', 'main']
const DEP_FIELDS = ['dependencies', 'devDependencies', 'peerDependencies']
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/

const version = process.argv[2]

if (!version) {
  console.error('用法: node scripts/bump-version.mjs <version>')
  console.error('示例: node scripts/bump-version.mjs 1.0.0')
  process.exit(1)
}

if (!SEMVER.test(version)) {
  console.error(`[bump-version] 非法版本号: "${version}"，应形如 1.0.0 / 1.2.3-beta.1`)
  process.exit(1)
}

async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'))
}

async function writeJson(file, data) {
  await writeFile(file, JSON.stringify(data, null, 2) + '\n', 'utf8')
}

/** 同步子包对 @ts-element-ui/* 的依赖版本，返回变更描述 */
function syncInternalDeps(pkg, next) {
  const changes = []
  for (const field of DEP_FIELDS) {
    const deps = pkg[field]
    if (!deps) continue
    for (const name of Object.keys(deps)) {
      if (!name.startsWith('@ts-element-ui/')) continue
      const before = deps[name]
      const after = `^${next}`
      if (before !== after) {
        deps[name] = after
        changes.push(`${field}.${name}: ${before} -> ${after}`)
      }
    }
  }
  return changes
}

async function main() {
  const targets = [
    { label: 'root', dir: rootDir },
    ...PACKAGES.map((name) => ({ label: `packages/${name}`, dir: join(rootDir, 'packages', name) })),
  ]

  console.log(`[bump-version] 目标版本: ${version}\n`)

  for (const target of targets) {
    const file = join(target.dir, 'package.json')
    const pkg = await readJson(file)
    const before = pkg.version

    pkg.version = version
    const depChanges = syncInternalDeps(pkg, version)

    await writeJson(file, pkg)
    console.log(`${target.label.padEnd(24)} ${before} -> ${version}`)
    for (const change of depChanges) {
      console.log(`  deps ${change}`)
    }
  }

  console.log(`\n[bump-version] 完成：所有版本已更新为 ${version}（未执行 git commit）。`)
}

main().catch((err) => {
  console.error('[bump-version] 失败:', err)
  process.exit(1)
})