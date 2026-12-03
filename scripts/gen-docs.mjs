// 根据 api.json + 模板批量生成组件 md 文档
// 用法: node scripts/gen-docs.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const API_PATH = path.resolve(__dirname, '../packages/docs-site/api.json')
const OUT_DIR = path.resolve(__dirname, '../packages/docs-site/docs/components')

const api = JSON.parse(fs.readFileSync(API_PATH, 'utf-8'))

function cap(s) { return s.split('-').map(x => x[0].toUpperCase() + x.slice(1)).join('') }

function genPropsTable(props) {
  if (!props.length) return '*No props available.*'
  const header = '| Name | Type | Default | Required | Description |\n|------|------|---------|----------|-------------|'
  const rows = props.map(p =>
    `| \`${p.name}\` | \`${p.type.replace(/`/g, '')}\` | ${p.defaultVal} | ${p.required ? '✅' : '—'} | ${p.comment || ''} |`
  )
  return [header, ...rows].join('\n')
}

function genEmitsTable(emits) {
  if (!emits.length) return '*No emits available.*'
  const header = '| Name | Description |\n|------|-------------|'
  const rows = emits.map(e => `| \`${e.name}\` | ${e.comment || ''} |`)
  return [header, ...rows].join('\n')
}

function genUsage(dir) {
  // 映射到最可能的基础用法示例名
  const examples = {
    button: `<template>\n  <TsButton>Default</TsButton>\n  <TsButton type="primary">Primary</TsButton>\n  <TsButton type="success">Success</TsButton>\n  <TsButton type="warning">Warning</TsButton>\n  <TsButton type="danger">Danger</TsButton>\n</template>\n\n<script setup>\nimport { TsButton } from 'ts-element-ui'\n</script>`,
    input: `<template>\n  <TsInput v-model="text" placeholder="Enter here..." />\n</template>\n\n<script setup>\nimport { ref } from 'vue'\nconst text = ref('')\n</script>`,
    select: `<template>\n  <TsSelect v-model="val" :options="options" placeholder="Select one" />\n</template>\n\n<script setup>\nimport { ref } from 'vue'\nconst val = ref('')\nconst options = [\n  { label: 'Option 1', value: 'opt1' },\n  { label: 'Option 2', value: 'opt2' },\n]\n</script>`,
  }
  if (examples[dir]) return examples[dir]
  // 通用默认
  const cn = api[dir]?.cnName || dir
  const tag = api[dir]?.vueName || `Ts${cap(dir)}`
  return `<template>\n  <${tag} />\n</template>\n\n<script setup>\nimport { ${tag} } from 'ts-element-ui'\n\n// ${cn} — replace with real props for your use case\n</script>`
}

function genMd(dir, info) {
  const cnName = info.cnName
  const vueName = info.vueName
  const usage = genUsage(dir)

  return `---\npage: ${vueName}\ntitle: ${cnName}\nprev: /guide/quick-start\n---\n\n# ${cnName} · ${vueName}\n\n> TypeScript-first implementation of Element Plus \`${vueName}\`.\n\n## Features\n\n- ✅ Full TypeScript support\n- ✅ Zero runtime dependencies (except Vue 3)\n- ✅ API compatible with Element Plus\n- ✅ Dark mode ready\n\n## Installation\n\n\`\`\`ts\nimport { ${vueName} } from 'ts-element-ui'\n\`\`\`\n\nOr register globally:\n\n\`\`\`ts\nimport TSElement from 'ts-element-ui'\napp.use(TSElement)\n\`\`\`\n\n## Basic Usage\n\n:::demo\n\`\`\`vue\n${usage}\n\`\`\`\n:::\n\n## Props\n\n${genPropsTable(info.props)}\n\n## Emits\n\n${genEmitsTable(info.emits)}\n\n## Slots\n\n| Name | Description |\n|------|-------------|\n| \`default\` | Default content slot |\n\n## Style Customization\n\nAll components use CSS variables for theming. Override via:\n\n\`\`\`css\n:root { --ts-color-primary: #3b82f6; }\nhtml.dark { --ts-color-primary: #60a5fa; }\n\`\`\`\n\n## API Compatibility\n\nThis component implements the Element Plus \`${vueName}\` API. See the [Element Plus docs](https://element-plus.org/en-US/component/${dir}.html) for upstream reference.\n`
}

let count = 0
for (const [dir, info] of Object.entries(api)) {
  // 跳过非组件目录
  if (dir === 'directives') continue
  count++
  const md = genMd(dir, info)
  fs.writeFileSync(path.join(OUT_DIR, `${dir}.md`), md, 'utf-8')
}
console.log(`Generated ${count} component docs → ${path.relative(process.cwd(), OUT_DIR)}/`)
