import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC = path.resolve(__dirname, '../packages/docs-site/docs')
const OUT = path.resolve(__dirname, '../packages/docs-site/docs-zh')

// 翻译词典（长的在短的前面避免冲突）
const DICT = [
  // 大标题/章节
  ['Basic Usage', '基础用法'],
  ['Basic Components', '基础组件'],
  ['Form Components', '表单组件'],
  ['Data Display', '数据展示'],
  ['Navigation', '导航组件'],
  ['Feedback Components', '反馈组件'],
  ['Feedback', '反馈组件'],
  ['Others', '其他'],
  ['Features', '特性'],
  ['Installation', '安装'],
  ['Prerequisites', '前置条件'],
  ['Package Manager', '包管理器'],
  ['Peer Dependencies', '对等依赖'],
  ['Import Styles', '导入样式'],
  ['Verify the Install', '验证安装'],
  ['Props', '属性'],
  ['Emits', '事件'],
  ['Slots', '插槽'],
  ['Events', '事件'],
  ['Methods', '方法'],
  ['Style Customization', '样式定制'],
  ['API Compatibility', 'API 兼容性'],
  ['Usage', '使用方式'],
  ['Overview', '总览'],
  ['Getting Started', '快速开始'],
  ['Reference', '参考'],
  ['Description', '说明'],
  ['Type', '类型'],
  ['Default', '默认值'],
  ['Required', '是否必填'],
  ['Name', '名称'],
  ['Live Demo', '在线演示'],
  ['Why TSElement?', '为什么选择 TSElement？'],
  ['Quick Start', '快速开始'],
  ['Introduction', '简介'],
  ['Internationalization', '国际化'],
  ['Dark Mode', '暗黑模式'],
  ['Contributing', '贡献指南'],
  ['Table of Contents', '目录'],
  ['Dependencies', '依赖'],
  // 段落开头语
  ['TypeScript-first implementation', 'TypeScript 原生实现'],
  ['See the Element Plus docs', '详见 Element Plus 官方文档'],
  ['See the', '详见'],
  ['Zero runtime dependencies', '零运行时依赖'],
  ['Dark mode ready', '支持暗黑模式'],
  ['Full TypeScript support', '完整 TypeScript 支持'],
  ['Default content slot', '默认内容插槽'],
  ['No props available', '暂无属性'],
  ['No emits available', '暂无事件'],
  ['Supports v-model', '支持 v-model 双向绑定'],
  ['Boolean', '布尔值'],
  ['String', '字符串'],
  ['Number', '数字'],
  ['Function', '函数'],
  ['Object', '对象'],
  ['Array', '数组'],
  ['Or register globally:', '或全局注册：'],
  ['Or import the SCSS source directly if your build pipeline supports it:', '如果你的构建流程支持，也可以直接导入 SCSS 源码：'],
  ['All components use CSS variables for theming. Override via:', '所有组件使用 CSS 变量进行主题定制，可通过以下方式覆盖：'],
  ['This component implements the Element Plus', '本组件实现了 Element Plus 的'],
  ['API. See the', 'API，详见'],
  ['for upstream reference.', '获取上游参考。'],
  ['Built from the ground up with strict TypeScript. Every prop, event and slot is fully typed out of the box. No `any`, no guessing.', '从底层严格使用 TypeScript 构建。每个 prop、event 和 slot 都开箱即用地完整类型化。没有 `any`，无需猜测。'],
  ['Unlike Element Plus which bundles 15+ runtime libraries, TSElement depends only on Vue 3. Date formatting, color utilities, lodash helpers — all self-built.', 'Element Plus 打包了 15+ 运行时库，而 TSElement 仅依赖 Vue 3。日期格式化、颜色工具、lodash 辅助函数 — 全部自研。'],
  ['The same API you already know. Migrate from Element Plus by swapping the import — most projects drop in with fewer than 7% adjustments.', '相同的 API，切换导入即可从 Element Plus 迁移 — 大多数项目调整量不到 7%。'],
  ['Element Plus ships at ~800KB gzipped. TSElement is 11x smaller. Tree-shakeable by design — import only what you use.', 'Element Plus gzip 后约 800KB，TSElement 小 11 倍。原生支持 Tree-shaking — 按需导入。'],
  ['Here is a quick taste of what the components look like:', '以下是组件效果预览：'],
  ['Element Plus is a battle-tested library loved by thousands of Vue projects. But with ~800KB gzipped runtime weight and a complex dependency graph, it often bloats modern bundles.', 'Element Plus 是经过实战检验的库，深受数千个 Vue 项目喜爱。但 ~800KB gzip 的运行时体积和复杂的依赖图，常常导致现代应用包体积膨胀。'],
  ['TSElement re-implements the same component API with three goals in mind:', 'TSElement 重新实现了相同的组件 API，围绕三个目标：'],
  ['Small — zero runtime deps, 73KB gzipped for the full library.', '轻量 — 零运行时依赖，整个库 gzip 后仅 73KB。'],
  ['Typed — strict TypeScript everywhere, hand-written type definitions.', '类型安全 — 全量严格 TypeScript，手写类型定义。'],
  ['Compatible — if Element Plus has it, TSElement probably has it too (81 components and growing).', '兼容 — Element Plus 有的组件，TSElement 大概率也有（81+ 组件，持续增长中）。'],
  ['Head over to the', '前往'],
  ['page to learn more, or jump straight to', '了解更多，或直接跳到'],
  ['to try it out.', '开始试用。'],
  ['Choose your favorite:', '选择你喜欢的：'],
  ['TSElement has a single peer dependency —', 'TSElement 只有一个对等依赖 —'],
  ['There are', ''],
  ['runtime dependencies.', '运行时依赖。'],
  ['Your project\'s package.json (should already have)', '你的项目 package.json（应该已有）'],
  ['TSElement ships with a CSS-variable-based stylesheet compiled from SCSS. Import it once at the entry of your application:', 'TSElement 提供编译自 SCSS 的 CSS 变量样式表。在应用入口导入一次即可：'],
  ['Add a', '添加一个'],
  ['to your component and confirm it renders:', '到组件中确认它能正常渲染：'],
  ['If you see a blue', '如果看到蓝色的'],
  ['button, you are ready to go. Head over to', '按钮，说明一切就绪。前往'],
  ['for the three usage patterns — global install, auto-import, and on-demand import.', '了解三种使用方式 — 全局安装、自动导入和按需导入。'],
  // 通用短语
  ['Click me', '点击我'],
  ['Enter here', '请输入'],
  ['Select one', '请选择'],
  ['Enter', '输入'],
  ['Select', '选择'],
  ['Enter your password', '请输入密码'],
  ['Save', '保存'],
  ['Cancel', '取消'],
  ['Confirm', '确认'],
  ['OK', '确定'],
  ['Default', '默认'],
  ['New Project', '新建项目'],
  ['Import Data', '导入数据'],
  ['Delete All', '删除全部'],
  ['Hello TSElement', '你好 TSElement'],
  ['User Profile', '用户信息'],
  ['Quick Actions', '快捷操作'],
  ['Online', '在线'],
  ['Get Started', '快速开始'],
  ['View on GitHub', 'GitHub 查看'],
  ['Released under the MIT License.', '基于 MIT 许可证开源。'],
]

function translate(text) {
  // 保护策略：先保护外层，再保护内层，避免嵌套占位符
  const protectedItems = []

  // 1. 先保护 :::demo ... ::: 等 vitepress 容器（最外层）
  let out = text.replace(/:::[\s\S]*?:::/g, (m) => {
    protectedItems.push(m)
    return `__P_${protectedItems.length - 1}__`
  })

  // 2. 再保护独立的 ```...``` 代码块（此时 ::: 内的 ``` 已被保护）
  out = out.replace(/```[\s\S]*?```/g, (m) => {
    protectedItems.push(m)
    return `__P_${protectedItems.length - 1}__`
  })

  // 3. 最后保护行内 `code`
  out = out.replace(/`[^`]+`/g, (m) => {
    protectedItems.push(m)
    return `__P_${protectedItems.length - 1}__`
  })

  // 逐行翻译（跳过表格行、frontmatter yaml）
  const lines = out.split('\n')
  const translatedLines = lines.map(line => {
    // 保护占位符原样返回
    if (/^__P_\d+__$/.test(line)) return line
    // 跳过表格行
    if (line.startsWith('|')) return line
    // 跳过 frontmatter 的 yaml 块
    if (/^(page|prev|next|title|order|layout):/.test(line)) return line
    // 跳过 markdown 表格分隔线
    if (/^\|[-|:]+\|?$/.test(line)) return line
    // 跳过缩进代码
    if (line.startsWith('  ') || line.startsWith('\t')) return line

    let l = line
    for (const [en, zh] of DICT) {
      // 转义正则特殊字符
      const escaped = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      l = l.replace(new RegExp(`\\b${escaped}\\b`, 'g'), zh)
    }
    return l
  })
  out = translatedLines.join('\n')

  // 恢复保护的代码块
  out = out.replace(/__P_(\d+)__/g, (_, i) => protectedItems[+i])

  return out
}

// 拷贝目录结构
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const sp = path.join(src, entry.name)
    const dp = path.join(dest, entry.name)
    if (entry.isDirectory()) {
      copyDir(sp, dp)
    } else if (entry.name.endsWith('.md')) {
      const content = fs.readFileSync(sp, 'utf-8')
      const translated = translate(content)
      fs.writeFileSync(dp, translated, 'utf-8')
    } else {
      fs.copyFileSync(sp, dp)
    }
  }
}

if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true })
copyDir(SRC, OUT)

const count = fs
  .readdirSync(OUT, { recursive: true })
  .filter((f) => f.endsWith('.md')).length
console.log(`✅ Translated ${count} .md files → ${path.relative(process.cwd(), OUT)}/`)
