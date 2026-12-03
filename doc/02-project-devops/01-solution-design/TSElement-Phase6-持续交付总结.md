# ts-element Phase 6 持续交付总结

> 交付日期：2026-12-01
> 基线：Phase 5（58 测试文件 / 452 用例 / 55.45% 覆盖率 / E2E 16）
> 本轮：质量攻坚 + 生态完善

---

## 一、核心指标对比

| 指标 | Phase 5 | **Phase 6** | 增幅 |
|------|---------|-------------|------|
| 测试文件 | 58 | **78** | +20 |
| 测试用例 | 452 | **651** | +199 |
| 行覆盖率 | 55.45% | **83.65%** | **+28.2 pt** |
| 分支覆盖率 | — | **75.84%** | — |
| E2E 用例 | 16 | **25** | +9 |
| 组件数 | 81 | 81 | — |
| 运行时依赖 | 1（Vue 3） | 1（Vue 3） | — |

---

## 二、覆盖率攻坚（55.45% → 83.65%）

### 新增 20 个测试文件

| 组件 | 用例数 | 组件 | 用例数 |
|------|--------|------|--------|
| InputNumber | 16 | TimeSelect | 9 |
| Autocomplete | 14 | Breadcrumb | 8 |
| Drawer | 14 | Segmentied | 8 |
| SelectV2 | 13 | Affix | 7 |
| Image | 13 | Link | 7 |
| TreeSelect | 13 | Backtop | 7 |
| Typography | 13 | Anchor | 8 |
| Grid | 12 | Border | 6 |
| Statistic | 11 | Color | 6 |
| Collapse | 10 | index-barrel | 4 |

### 关键收益点

- **`index-barrel.test.ts`**：通过 `import '../src/index'` + 执行 `install(app)`，
  一次性覆盖主入口（620 行，→100%）与约 80 个组件的 `index.ts` 导出文件。
  这是本轮覆盖率跃升的最大杠杆。
- 断言全部基于源码真实 class 与行为（`ts-input-number__increase`、`ts-segmented__item` 等）。
- jsdom 兼容处理：`requestAnimationFrame` stub、`window.scrollTo` mock、
  jsdom 将 `#000` 序列化为 `rgb(0,0,0)` 的断言口径校正。

---

## 三、E2E 扩到 25 + 三处真实缺陷修复

### 3.1 修复的缺陷（非测试绕过，均为源码修复）

| 缺陷 | 根因 | 修复 |
|------|------|------|
| **Card 无法使用** | `card/Card.ts` 存在但主入口未导出 | `index.ts` 补 import/export/install；`global-components.d.ts` 补 `TsCard` |
| **Switch 不可见** | 样式依赖不存在的 `.ts-switch__wrapper`，开关无尺寸 | 重写 `switch.scss`：以 `.ts-switch` 为尺寸载体，`.ts-switch__action` 绝对定位，`--checked`/`--disabled` 生效 |
| **Checkbox 不可见** | `.ts-checkbox__input{opacity:0;width:0;height:0}` 误隐藏整个容器 | 只隐藏原生 `.ts-checkbox__original`；勾选态改由 `.ts-checkbox--checked` 驱动 |
| **Progress 整体不可见** | 组件渲染 `.ts-progress-bar__inner`，SCSS 写的是 `__line`/`__bar`，类名完全对不上 | 按真实 DOM 重写线性条/文字/圆形仪表盘选择器 |

### 3.2 新增 9 个 E2E 用例

Switch / Checkbox / Progress / Card / InputNumber / Collapse / Breadcrumb / Statistic / Link / Segmented

**结果：25/25 通过（chromium，1.1 分钟）**

---

## 四、Nuxt module 封装

### 产物

- `packages/main/nuxt.ts` — `defineNuxtModule`，`configKey: 'tsElement'`
- `packages/main/runtime/plugin.ts` — `app.use(TSElement)` + 注册 `v-loading` / `v-infinite-scroll`
- `packages/main/package.json` — 新增 `exports["./nuxt"]`
- `packages/main/src/index.ts` — 补 `export { default } from '@ts-element-ui/components'`
  （原入口只有 named export，`import TSElement from 'ts-element-ui'` 拿不到默认导出）

### 用户用法

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['ts-element-ui/nuxt'],
  tsElement: { importStyle: true, directives: true },
})
```

---

## 五、VitePress 真实 Playground

### 改造内容

- 新增 `packages/docs-site/.vitepress/theme/components/DemoBlock.vue`
  — 支持插槽真实渲染 + 按组件名解析兜底 + Show code 折叠
- 新增 `.vitepress/theme/index.ts` — 全局注册全部 `Ts*` 组件 + 引入主题样式
- 改造 5 个文档页：button / tag / badge / avatar / progress
  由 `:::demo` 纯代码块改为 `<DemoBlock>` **真实渲染**

### 构建产物抽查（确认真渲染而非仅展示代码）

| 页面 | 渲染出的组件节点数 |
|------|-------------------|
| button.html | 5 × `.ts-btn`（构建产物二次核验 5） |
| tag.html | 20 × `.ts-tag` |
| badge.html | 13 × `.ts-badge` |
| avatar.html | 12 × `.ts-avatar` |
| progress.html | 17 × `.ts-progress` |

样式已打包进 `assets/style.*.css`。

---

## 六、全链路验证结果

| 检查项 | 命令 | 结果 |
|--------|------|------|
| 类型检查 | `npx tsc --noEmit` | ✅ exit 0 |
| 单元测试 | `npx vitest run` | ✅ 78 files / 651 tests |
| 覆盖率 | `npx vitest run --coverage` | ✅ 83.65% lines |
| SSR 渲染 | `node examples/ssr-render/ssr.mjs` | ✅ 4/4 |
| E2E | `npx playwright test` | ✅ 25/25 |
| 全链路构建 | `npm run build` | ✅ exit 0（6 子包） |
| 文档站 | `npx vitepress build` | ✅ exit 0，真实渲染 |

> 已知非阻塞项：`npm run build` 输出 TS 5.9.3 vs vite-plugin-dts 内置 5.4.2 的
> API Extractor 版本提示，不影响声明文件生成（exit 0）。后续可将
> vite-plugin-dts 升级到 v4 消除提示。

---

## 七、本轮新增/修改文件清单（39 个）

**测试（20 个）**
`input-number / autocomplete / select-v2 / image / drawer / time-select / collapse /
breadcrumb / statistic / link / affix / anchor / backtop / typography / border /
color / segmented / tree-select / grid / index-barrel`（均 `.test.ts`）

**源码修复（6 个）**
`packages/components/src/index.ts`、`src/global-components.d.ts`、
`theme-chalk/src/switch.scss`、`checkbox.scss`、`progress.scss`、
`packages/main/src/index.ts`

**Nuxt module（3 个）**
`packages/main/nuxt.ts`、`packages/main/runtime/plugin.ts`、`packages/main/package.json`

**Playground（7 个）**
`.vitepress/theme/index.ts`、`.vitepress/theme/components/DemoBlock.vue`、
`docs/components/{button,tag,badge,avatar,progress}.md`

**E2E（2 个）**
`e2e/components.spec.ts`、`examples/e2e-page/index.html`

**示例（1 个）**
`examples/nuxt-demo/nuxt.config.ts`

---

## 八、下一轮建议

| 优先级 | 项目 | 说明 |
|--------|------|------|
| P2 | 函数覆盖率 57% → 75% | 当前分支/行覆盖已高，函数覆盖是短板（大量 h() 内联渲染函数） |
| P2 | 中文文档站同步 Playground | `docs/zh/components/*.md` 仍是 `:::demo` 形式 |
| P3 | vite-plugin-dts 升级 v4 | 消除 TS 版本告警 |
| P3 | 组件级 tree-shaking 验证 | sideEffects + per-component chunk |
| P4 | npm publish 实发 | 需 NPM_TOKEN 与版本号定版 |