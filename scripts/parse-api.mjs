// 从 @ts-element-ui/components TS 源码解析 props/emits，输出结构化 JSON
// 用法: node scripts/parse-api.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const COMPONENTS_SRC = path.resolve(__dirname, '../packages/components/src')
const OUT_PATH = path.resolve(__dirname, '../packages/docs-site/api.json')

const CN_NAMES = {
  button: '按钮', icon: '图标', link: '链接', space: '间距', scrollbar: '滚动条',
  container: '布局容器', grid: '栅格',
  input: '输入框', 'input-number': '数字输入', select: '选择器', autocomplete: '自动补全',
  cascader: '级联选择', 'tree-select': '树选择', radio: '单选', checkbox: '多选', switch: '开关',
  slider: '滑块', 'time-picker': '时间选择', 'time-select': '时间步进', 'date-picker': '日期选择',
  'date-time-picker': '日期时间', rate: '评分', upload: '上传', 'color-picker': '颜色选择',
  'color-picker-panel': '颜色面板', transfer: '穿梭框', form: '表单', 'form-item': '表单项',
  'input-tag': '标签输入', 'input-otp': '验证码输入', mention: '提及',
  'date-picker-panel': '日期面板',
  table: '表格', 'table-v2': '虚拟化表格', pagination: '分页', tag: '标签', progress: '进度条',
  badge: '徽标', avatar: '头像', skeleton: '骨架屏', empty: '空状态', result: '结果',
  descriptions: '描述列表', timeline: '时间线', tree: '树', 'tree-v2': '虚拟化树',
  image: '图片', calendar: '日历', carousel: '轮播', segmented: '分段', statistic: '统计数值',
  card: '卡片', backtop: '回到顶部', divider: '分割线', splitter: '分隔面板', tour: '漫游引导',
  typography: '排版',
  menu: '菜单', 'menu-item': '菜单项', 'sub-menu': '子菜单', tabs: '标签页', 'tab-pane': '标签项',
  breadcrumb: '面包屑', 'breadcrumb-item': '面包屑项', steps: '步骤条', step: '步骤',
  dropdown: '下拉菜单', 'dropdown-menu': '下拉菜单组', 'dropdown-item': '下拉菜单项',
  'page-header': '页头', affix: '固钉', anchor: '锚点', 'anchor-link': '锚点链接',
  dialog: '对话框', drawer: '抽屉', tooltip: '文字提示', popover: '弹出框',
  popconfirm: '弹出确认', message: '消息提示', 'messagebox': '消息盒子', notification: '通知',
  alert: '警告', 'config-provider': '配置容器', border: '边框', color: '颜色块', watermark: '水印',
  'directives': '指令', 'infinite-scroll': '无限滚动', 'resize-observer': '尺寸观察',
}

function extractTopLevelObject(src, exportName) {
  // 找 `export const xxxProps = {` 然后深度匹配到对应的 `}`
  const re = new RegExp(`export\\s+const\\s+${exportName}\\s*=\\s*\\{`)
  const m = src.match(re)
  if (!m) return null
  const braceStart = m.index + m[0].length - 1 // 指向第一个 {
  let depth = 0, end = -1
  for (let i = braceStart; i < src.length; i++) {
    if (src[i] === '{') depth++
    else if (src[i] === '}') { depth--; if (depth === 0) { end = i + 1; break } }
  }
  if (end === -1) return null
  return { start: braceStart, end, body: src.slice(braceStart + 1, end - 1) }
}

// 更 robust 的 props 解析
function parseProps(src) {
  const ex = extractTopLevelObject(src, '\\w+Props')
  if (!ex) return []
  const { body } = ex

  const props = []
  // 找每个顶层 "name: {" 或 "name: {" 前面可能有 /** */
  // 用正则 find all，然后在每个 match 处 start 计 depth
  const re = /(\/\*\*[\s\S]*?\*\/\s+)?(\w+)\s*:\s*\{/g
  let m
  while ((m = re.exec(body))) {
    const commentRaw = (m[1] || '').replace(/^\/\*\*|\*\/$/g, '').replace(/^\s*\*\s*/gm, '').trim()
    const name = m[2]
    // 从这个 match 的最后一个字符（即 `{`）的位置开始算 depth
    const braceIdx = m.index + m[0].length - 1
    let depth = 0, end = -1
    for (let i = braceIdx; i < body.length; i++) {
      if (body[i] === '{') depth++
      else if (body[i] === '}') { depth--; if (depth === 0) { end = i + 1; break } }
    }
    if (end === -1) continue
    const entryBody = body.slice(braceIdx + 1, end - 1)

    const typeMatch = entryBody.match(/\btype\s*:\s*([^,\n\r]+)/)
    const defMatch = entryBody.match(/\bdefault\s*:\s*([^,\n\r]+)/)
    const required = /\brequired\s*:\s*true/.test(entryBody)

    let type = typeMatch ? typeMatch[1].trim() : ''
    type = type.replace(/^String as\s*/, '').replace(/^Boolean\b/, 'Boolean').replace(/^Number\b/, 'Number')

    props.push({
      name,
      comment: commentRaw,
      type,
      defaultVal: defMatch ? defMatch[1].trim() : (required ? '—' : '—'),
      required,
    })
  }
  return props
}

function parseEmits(src) {
  const ex = extractTopLevelObject(src, '\\w+Emits')
  if (!ex) return []
  const emits = []
  const re = /(\/\*\*[\s\S]*?\*\/\s+)?(\w+)\s*:\s*\(/g
  let m
  while ((m = re.exec(ex.body))) {
    const comment = (m[1] || '').replace(/^\/\*\*|\*\/$/g, '').replace(/^\s*\*\s*/gm, '').trim()
    emits.push({ name: m[2], comment })
  }
  return emits
}

// 收集所有组件目录
const dirs = fs.readdirSync(COMPONENTS_SRC).filter(d => {
  const full = path.join(COMPONENTS_SRC, d)
  return fs.statSync(full).isDirectory()
})

const result = {}
for (const dir of dirs) {
  const dirPath = path.join(COMPONENTS_SRC, dir)
  const files = fs.readdirSync(dirPath).filter(f => f.endsWith('.ts') && f !== 'index.ts')
  if (files.length === 0) continue
  const target = files.find(f => f.toLowerCase() === `${dir}.ts`) || files[0]
  const src = fs.readFileSync(path.join(dirPath, target), 'utf-8')

  const props = parseProps(src)
  const emits = parseEmits(src)

  const nameMatch = src.match(/name\s*:\s*['"]([^'"]+)['"]/)
  const vName = nameMatch ? nameMatch[1] : `Ts${dir.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join('')}`

  result[dir] = {
    dir,
    vueName: vName,
    cnName: CN_NAMES[dir] || dir,
    file: target,
    props,
    emits,
  }
}

fs.writeFileSync(OUT_PATH, JSON.stringify(result, null, 2), 'utf-8')
const counts = Object.fromEntries(Object.entries(result).map(([k, v]) => [k, v.props.length]))
console.log(`Parsed ${Object.keys(result).length} components → ${path.relative(process.cwd(), OUT_PATH)}`)
console.log('Propx per component (first 10):', Object.entries(counts).slice(0, 10).map(([k, v]) => `${k}=${v}`).join(', '))
