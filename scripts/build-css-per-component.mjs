/**
 * 构建 theme-chalk 的组件级 CSS 产物
 *
 * 对 packages/theme-chalk/src/*.scss 中每个组件样式文件单独编译，
 * 输出到 packages/theme-chalk/dist/components/<name>.css，
 * 从而支持用户按需引入单组件样式：
 *   import '@ts-element-ui/theme-chalk/components/button.css'
 *
 * 注意：必须在 `vite build`（会清空 dist）之后执行，避免产物被覆盖。
 */
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as sass from 'sass'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const srcDir = join(rootDir, 'packages/theme-chalk/src')
const outDir = join(rootDir, 'packages/theme-chalk/dist/components')
const varCssPath = join(srcDir, 'common/var.css')

// 与根 vite.config.ts 的 css.preprocessorOptions.scss.additionalData 保持一致
const additionalData = '@use "common/var" as *;\n'

// 单文件入口需要显式排除的文件
const EXCLUDE = new Set(['index.scss'])

async function main() {
  if (!existsSync(srcDir)) {
    throw new Error(`未找到 theme-chalk 源码目录: ${srcDir}`)
  }

  await mkdir(outDir, { recursive: true })

  // 组件样式依赖 --ts-* CSS 变量，把变量声明内联进每个组件 CSS，
  // 保证单组件样式可独立引入（与全量 index.css 共用同一份变量来源）。
  const varCss = (await readFile(varCssPath, 'utf8')).trim()

  const entries = await readdir(srcDir, { withFileTypes: true })
  const files = entries
    .filter((e) => e.isFile() && e.name.endsWith('.scss') && !e.name.startsWith('_'))
    .map((e) => e.name)
    .filter((name) => !EXCLUDE.has(name))
    .sort()

  let ok = 0
  const failed = []

  for (const file of files) {
    const name = file.replace(/\.scss$/, '')
    const filePath = join(srcDir, file)
    const source = await readFile(filePath, 'utf8')

    try {
      const result = sass.compileString(additionalData + source, {
        // 以源文件 URL 为基准，使 `common/var.scss` 等相对引用可解析
        url: pathToFileURL(filePath),
        loadPaths: [srcDir],
        style: 'expanded',
      })
      let css = result.css
      // @charset 必须是文件首行，先剥离再手动置顶
      if (css.startsWith('@charset')) {
        css = css.slice(css.indexOf('\n') + 1)
        css = `@charset "UTF-8";\n${varCss}\n${css}`
      } else {
        css = `${varCss}\n${css}`
      }
      await writeFile(join(outDir, `${name}.css`), css, 'utf8')
      ok++
    } catch (err) {
      failed.push(`${file}: ${err.message}`)
    }
  }

  if (failed.length) {
    console.error(`\n[build-css-per-component] ${failed.length} 个文件编译失败:`)
    for (const msg of failed) console.error('  - ' + msg)
    process.exitCode = 1
  }

  console.log(
    `[build-css-per-component] 已生成 ${ok} 个组件 CSS -> ${outDir}`
  )
}

main().catch((err) => {
  console.error('[build-css-per-component] 构建失败:', err)
  process.exit(1)
})