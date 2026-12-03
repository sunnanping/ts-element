import { build } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const entryDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ts-tree-'))
const distEntry = path.resolve('packages/components/dist/index.js')

fs.writeFileSync(path.join(entryDir, 'a.js'), `import { Button } from ${JSON.stringify(distEntry)}; export { Button }\n`)
fs.writeFileSync(path.join(entryDir, 'b.js'), `import * as TS from ${JSON.stringify(distEntry)}; export default TS\n`)

async function sizeOf(entry, outName) {
  const outDir = path.join(entryDir, outName)
  await build({
    configFile: false,
    logLevel: 'silent',
    build: {
      outDir,
      emptyOutDir: true,
      lib: { entry, formats: ['es'], fileName: () => 'out.js' },
      rollupOptions: {
        external: ['vue', '@ts-element-ui/utils', '@ts-element-ui/locale', '@ts-element-ui/hooks', '@ts-element-ui/theme-chalk'],
      },
      minify: 'esbuild',
    },
  })
  const out = path.join(outDir, 'out.js')
  return fs.statSync(out).size
}

const a = await sizeOf(path.join(entryDir, 'a.js'), 'out-a')
const b = await sizeOf(path.join(entryDir, 'b.js'), 'out-b')
console.log(`Button-only: ${(a / 1024).toFixed(1)} KB`)
console.log(`Full bundle: ${(b / 1024).toFixed(1)} KB`)
console.log(`Ratio: ${((a / b) * 100).toFixed(1)}%`)
if (a < b * 0.5) console.log('✅ Tree-shaking works (single component < 50% of full)')
else {
  console.log('❌ Tree-shaking weak')
  process.exitCode = 1
}

fs.rmSync(entryDir, { recursive: true, force: true })