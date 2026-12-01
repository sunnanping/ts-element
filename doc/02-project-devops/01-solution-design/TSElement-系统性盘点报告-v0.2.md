# ts-element 系统性盘点报告 · v0.2

> 盘点日期：2026-12-01
> 盘点范围：8 大系统维度 × 81 组件
> 当前版本：v0.2（81/81 EP 组件 + VitePress 文档站）

---

## 一、总体评估

| 维度 | 完整度 | 关键硬伤 |
|------|--------|----------|
| 主题系统 | 70% | theme-chalk 无 dist 产物 |
| 构建产物 | 40% | 仅 ESM，无 CJS，无 CSS 产物，无 main 包 |
| 类型生成 | 60% | 无 GlobalComponents 全局声明 |
| i18n 国际化 | 35% | 仅 2 语言，组件缺 locale 键 |
| SSR 服务端渲染 | 5% | 108 处 window/document 无守卫 |
| a11y 无障碍 | 20% | aria- 零命中，零 role，零 focus trap |
| 文档站 | 70% | 仅 en-US，无 playground demo |
| 测试体系 | 10% | 零单测，零 E2E，零 CI |
| **平均** | **38.75%** | — |

---

## 二、8 大维度详细盘点

### 1. 主题系统 (70%)

| 项目 | 现状 |
|------|------|
| SCSS 变量 | ✅ `packages/theme-chalk/src/common/var.scss` 完整（颜色/尺寸/圆角/阴影） |
| CSS 变量 | ✅ `var.css` 含暗黑模式 `html.dark` 覆盖 |
| 组件 SCSS | ✅ 43 个组件 SCSS 文件 |
| 颜色工具 | ✅ `packages/utils/src/color.ts` generateThemePalette |
| useTheme API | ✅ `hooks/composables.ts` useTheme 支持 5 色切换 |
| **dist 产物** | ❌ **无 vite config，无 npm run build，无 dist/** |
| **运行时主题色注入** | ❌ 缺 `injectCSSVars({ primary: '#3b82f6' })` 函数 |
| **主题预设** | ❌ 无预设主题包（element 默认 / ant / vuetify） |

**补齐建议**：给 theme-chalk 加 vite config（scss 插件 + postcss），输出 `dist/index.css` 和 `dist/index.min.css`

---

### 2. 构建产物 (40%)

| 项目 | 现状 |
|------|------|
| components ESM | ✅ `dist/index.js` 329 KB |
| components CJS | ❌ 无 |
| CSS 抽离 | ❌ 无（用户需手动 import SCSS） |
| d.ts 类型 | ✅ `dist/index.d.ts` 307 KB（vite-plugin-dts + rollupTypes） |
| source map | ❌ 无 |
| tree-shaking | ⚠️ 单 chunk，未做 manualChunks |
| **packages/main** | ❌ **完全缺失**（package.json 引用了但目录不存在） |
| utils ESM+CJS | ✅ `dist/index.js` + `dist/index.cjs` |
| **构建验证脚本** | ✅ `npm run build:utils/components/theme/locale/main` |

**补齐建议**：Phase 1 最高优先级——创建 main 包 + components 加 CJS 输出 + theme-chalk 加 CSS 构建

---

### 3. 类型生成 (60%)

| 项目 | 现状 |
|------|------|
| vite-plugin-dts | ✅ 配置 `rollupTypes: true` |
| Props 导出 | ✅ 每个组件 index.ts 有 `export type XxxProps` |
| Emits 导出 | ✅ `export type XxxEmits` |
| **GlobalComponents** | ❌ **无全局声明，template 无自动补全** |
| 子路径导出 | ✅ `exports: { ".", "./xxx" }` 配置（需验证） |
| CSS 模块类型 | ❌ 无 `.module.scss` |

**补齐建议**：创建 `src/global-components.d.ts`，声明所有 TsXxx 组件到 Vue 全局类型

---

### 4. i18n 国际化 (35%)

| 项目 | 现状 |
|------|------|
| zh-cn | ✅ `lang/zh-cn.ts` |
| en | ✅ `lang/en.ts` |
| EP 其他语言（40+） | ❌ 无 |
| useLocale API | ✅ `hooks` 提供 `t(key, params)` |
| 组件 locale 键 | ⚠️ 部分新组件（notification/watermark/splitter/tour）缺键 |
| **ConfigProvider locale 注入** | ✅ provide 注入 |
| **运行时 setLocale** | ❌ 无（需加 `setLocale()` 函数） |
| 按组件粒度覆盖 | ✅ ConfigProvider 架构已支持 |

**补齐建议**：补新组件 locale 键 + 加 setLocale() + 扩到 8 种常用语言（ja/ko/fr/de/es/ru/zh-tw）

---

### 5. SSR 服务端渲染 (5%)

| 项目 | 现状 |
|------|------|
| 总 window/document 访问 | **108 处** |
| 有 isClient 守卫 | ~20 处（hooks 使用） |
| 无守卫的直接访问 | **~88 处** |
| 典型问题组件 | Dialog/Drawer（createPortal/appendToBody）、Tooltip/Popover（getBoundingClientRect）、Watermark（canvas） |
| vite ssr.external | ❌ 未配置 |
| **Nuxt SSR 示例** | ❌ 无 |
| **isClient() 工具** | ❌ 未封装（需从 window 访问提取） |

**补齐建议**：P1 最高优先级——在 `utils` 加 `isClient()` 函数，批量替换 88 处直接访问；SSR 组件模板改用 teleport + 的 ssr-safe 模式

---

### 6. a11y 无障碍 (20%)

| 项目 | 现状 |
|------|------|
| aria-* 属性 | **零命中** |
| role 属性 | **零命中** |
| focus trap | ❌ Dialog/Drawer 无 |
| 键盘导航 | ⚠️ Select/Tabs/Menu 部分支持 |
| 屏幕阅读器 label | ❌ 无 aria-label/aria-labelledby |
| 对比度文档 | ❌ 无 |
| **WCAG 合规声明** | ❌ 无 |

**补齐建议**：Dialog/Drawer 加 focus trap + role="dialog" aria-modal；Button 加 type="button"；Input 加 aria-label；Select/Menu 加键盘导航和 aria-expanded

---

### 7. 文档站 (70%)

| 项目 | 现状 |
|------|------|
| VitePress 框架 | ✅ v1.6.4 |
| 组件 md 覆盖 | ✅ 77/81（缺 4 个） |
| Guide 文档 | ✅ introduction/installation/quick-start/i18n/dark-mode/contributing |
| **双语** | ❌ 仅 en-US（config.ts lang: 'en-US'） |
| **Playground 可运行示例** | ❌ :::demo 块只是代码展示，无 Vue SFC 实际渲染 |
| **API 自动生成** | ✅ scripts/parse-api.mjs + gen-docs.mjs |
| 版本切换 | ❌ 无 |
| 搜索 | ✅ local search provider |
| 暗黑模式 | ✅ VitePress 内置 + ts-element CSS 变量 |

**补齐建议**：加中文 docs（`docs/zh/`）+ 真实 VitePress :::demo Vue SFC 渲染 + 版本菜单

---

### 8. 测试体系 (10%)

| 项目 | 现状 |
|------|------|
| vitest.config.ts | ✅ 根目录有（但未配置完整） |
| @vue/test-utils | ❌ 未安装 |
| jsdom | ✅ 已安装 |
| 单元测试文件 | **零** |
| E2E 测试 | ❌ 无 playwright/cypress |
| coverage 配置 | ❌ 无 |
| **.github/workflows/ci.yml** | ❌ 零 CI |

**补齐建议**：安装 @vue/test-utils + vitest config 补全 + 10 核心组件冒烟测试 + GitHub Actions CI

---

## 三、Top 10 综合差距（按影响面 × 工作量 × 难度）

| # | 补齐项 | 影响面 | 工作量 | 优先级 | 说明 |
|---|--------|--------|--------|--------|------|
| 1 | 创建 `packages/main` 包 | 🔴 阻塞 npm install | 🟡 小 | **P0** | package.json 的 scripts 引用了但目录不存在 |
| 2 | components 加 CJS 输出 | 🔴 CommonJS 用户无法导入 | 🟡 小 | **P0** | vite.config.ts formats 加 'cjs' |
| 3 | theme-chalk 加 dist 构建 | 🔴 用户无法 import CSS | 🟡 小 | **P0** | 加 vite config + build 脚本 |
| 4 | SSR 守卫 (88 处) | 🟠 SSR 环境崩溃 | 🔴 大 | **P1** | 批量 isClient() 替换 |
| 5 | @vue/test-utils + 10 冒烟测试 | 🟠 发布质量保障 | 🟡 中 | **P1** | 覆盖 Button/Input/Form/Dialog |
| 6 | GlobalComponents 类型声明 | 🟡 template 自动补全 | 🟢 极小 | **P1** | 一个 d.ts 文件 |
| 7 | Dialog/Drawer focus trap + role | 🟡 a11y 基础 | 🟡 中 | **P2** | Dialog 加 role="dialog" aria-modal |
| 8 | 组件 locale 键补齐 | 🟡 多语言完整 | 🟡 中 | **P2** | 6 个新组件缺键 |
| 9 | CI GitHub Actions | 🟢 工程治理 | 🟢 极小 | **P2** | workflow yaml |
| 10 | 中文文档站 | 🟢 国内用户体验 | 🔴 大 | **P3** | 全部 md 翻译 |

---

## 四、补齐路线图

### Phase 1 — P0 硬伤（阻塞发布）
1. 创建 `packages/main` 包，导出 ts-element
2. components vite.config.ts 加 CJS + CSS 抽离
3. theme-chalk 加 vite build 输出 dist/index.css

### Phase 2 — P1 工程化
4. utils 加 `isClient()` 工具函数
5. 批量替换 88 处 window/document 访问
6. 加 GlobalComponents 全局类型声明
7. 安装 @vue/test-utils + 10 核心冒烟测试
8. CI workflow（vitest + tsc + vite build + vitepress build）

### Phase 3 — P2 完善
9. Dialog/Drawer 补 a11y（role + aria + focus trap）
10. 新组件 locale 键补齐
11. components rollup manualChunks
12. theme-chalk 预设主题（element / ant / vuetify）

### Phase 4 — P3 可选
13. 中文文档站（全部 md 翻译）
14. Playground 真实 Vue SFC 演示
15. Nuxt SSR 示例
16. E2E 测试（playwright）
17. locale 扩到 8+ 语言
