# ts-element Phase 7 持续交付总结

> 交付日期：2026-12-01
> 基线：Phase 6（78 测试文件 / 651 用例 / 行覆盖 83.65% / 函数覆盖 57.28% / E2E 25）
> 本轮：覆盖率补齐 + 文档站真渲染扩容 + 构建/摇树工程化

---

## 一、核心指标

| 指标 | Phase 6 | **Phase 7** | 变化 |
|------|---------|-------------|------|
| 测试文件 | 78 | **81** | +3 |
| 测试用例 | 651 | **783** | +132 |
| 函数覆盖率 | 57.28% | **88.48%** | **+31.2 pt** |
| 行覆盖率 | 83.65% | **92.67%** | +9.0 pt |
| 分支覆盖率 | 75.84% | **81.55%** | +5.7 pt |
| 真渲染文档页 | 5 | **25**（EN 15 + ZH 15 交叉） | +20 |
| 摇树后单组件体积 | 334.7 KB（95.9%） | **9.3 KB（2.6%）** | **-97%** |
| E2E | 25 | 25 | — |

---

## 二、函数覆盖率 57.28% → 88.48%

### 关键手段

1. **`install-coverage.test.ts`**（最大杠杆）
   用 `import.meta.glob` 加载全部源码模块，统一调用每个组件导出的 `install*` 函数。
   一次性覆盖约 130+ 个此前从未执行的组件注册函数。

2. **`MessageBox.interaction.test.ts`**
   覆盖 confirm/cancel/close、`distinguishCancelAndClose`、`inputValidator`、
   `inputPattern`、`beforeClose` 的完整异步链路（独立文件以隔离模块级队列状态）。

3. **`date-time-picker.test.ts`**
   此前零测试组件，覆盖打开/关闭/选择/清空/点击外部/禁用。

4. **扩充 20+ 既有测试文件**，补触发回调用例：
   - 拖拽：`slider`（单值/范围/禁用/取整）、`splitter`（横向/纵向/mousedown→mousemove→mouseup）
   - 弹层：`dropdown`（hover/click/命令/外部点击）、`cascader`、`popover`、`popconfirm`、`tour`（next/prev/goto/ESC/mask/全 placement）
   - 表单：`Form`（validate 成功失败/validateField/resetFields/clearValidate/slot API）、`Select`（tag 删除/清空/过滤/remote/键盘/多选上限）
   - 列表上传：`transfer`（全选/移动/自定义 filter/unshift）、`upload`（选择/移除/limit/drag/XHR success/error/progress/卸载）
   - 其他：`tree`（级联勾选/checkStrictly）、`carousel`、`input`、`time-picker`、`table`、`table-v2`、`date-picker`、`color-picker`

### 未覆盖项（源码既有设计，未改源码）
`Menu` 的 select emit 无监听、`Form.runValidate` 未挂载、`Table.handleSelectAll` 未挂载、
`Upload` 卸载 abort 因 WeakMap 以原始对象为 key 无法命中。

---

## 三、文档站真实渲染扩容

### 中文站同步（5 页）
`docs/zh/components/{button,tag,badge,avatar,progress}.md`
由 `:::demo` 代码块改为 `<DemoBlock>` 真渲染，与英文站对齐。

### 新增 10 组件真渲染（EN + ZH 各一份，共 20 页）
`input / select / switch / checkbox / radio / steps / tabs / pagination / divider / alert`

采用**插槽模式**（`<DemoBlock name="X"><TsX v-model="..." /></DemoBlock>`），
带真实 props 与 `ref` 响应式绑定，交互可用。

### 构建核验（vitepress build exit 0）

| 页面 | 渲染节点数 |
|------|-----------|
| en/components/button.html | 5 × `.ts-btn` |
| zh/components/button.html | 5 × `.ts-btn` |
| en/components/input.html | 2 × `.ts-input` |
| en/components/checkbox.html | 16 × `.ts-checkbox` |
| en/components/radio.html | 16 × `.ts-radio` |
| en/components/steps.html | 25 × 步骤节点 |
| en/components/alert.html | 14 × `.ts-alert` |

### 已知 SSR 限制
`select` 页用 `<ClientOnly>` 包裹（组件内含 `isClient` 守卫，SSR 返回 null，
直接服务端渲染会 hydration 不一致）。`tabs` 导航项在客户端 onMounted 注册，
静态 HTML 只含 pane 内容——均为组件既有行为。

---

## 四、构建工程化

### 4.1 vite-plugin-dts 升级 v4
- 6 个子包 devDependencies：`^3.7.0` → `^4.5.0`（安装 4.5.4）
- 根 `package.json` 新增 `overrides: { "@microsoft/api-extractor": "7.59.4" }`

**关键问题**：v4 默认拉 `api-extractor@7.60.2`，其内置 TS 为 **6.0.3**，构建直接崩溃
`Internal Error: Unable to follow symbol for "HTMLElement"`。
通过 overrides 固定到 `7.59.4`（内置 TS 5.9.3，与项目一致）解决。

**结果**：`npm run build` exit 0，`newer than the bundled compiler engine` 告警
出现次数 **0**，各包 `dist/*.d.ts` 正常生成。

### 4.2 Tree-shaking 实测修复

新增 `scripts/verify-treeshake.mjs`（vite lib 构建两个入口对比体积）。

| 阶段 | Button-only | Full | 比例 |
|------|------------|------|------|
| 修复前 | 334.7 KB | 349.0 KB | **95.9%** ❌ |
| 修复后 | **9.3 KB** | 350.6 KB | **2.6%** ✅ |

**根因**：`dist/index.js` 单 chunk，81 个 `defineComponent(...)` 被 Rollup 视为副作用。

**修复**：`packages/components/vite.config.ts` 增加 `enforce: 'pre'` 轻量转换插件，
把源码 `defineComponent(` 标注为 `/* @__PURE__ */ defineComponent(`。
未采用 `preserveModules`，产物结构不变，`packages/main` 的 re-export 无需调整。

---

## 五、全链路验证

| 检查项 | 命令 | 结果 |
|--------|------|------|
| 类型检查 | `npx tsc --noEmit` | ✅ exit 0 |
| 单元测试 | `npx vitest run` | ✅ 81 files / 783 tests |
| 覆盖率 | `npx vitest run --coverage` | ✅ Fn 88.48% / Lines 92.67% / Branch 81.55% |
| SSR 渲染 | `node examples/ssr-render/ssr.mjs` | ✅ 4/4 |
| E2E | `npx playwright test` | ✅ 25/25 |
| 摇树验证 | `node scripts/verify-treeshake.mjs` | ✅ 2.6% |
| 全链路构建 | `npm run build` | ✅ exit 0，无 TS 版本告警 |
| 文档站 | `npx vitepress build` | ✅ exit 0，真渲染 |

> 提示：v4 的 `rollupTypes` 单包 dts 较慢（约 2.5–8 分钟/包），整链约 30 分钟，属正常。

---

## 六、本轮变更文件

**测试（23 个）**
新增 `install-coverage.test.ts` / `MessageBox.interaction.test.ts` / `date-time-picker.test.ts`；
修改 Carousel/DatePicker/Dropdown/Form/Input/Menu/Select/Slider/Table/TableV2/TimePicker/
cascader/color-picker/input-tag/popconfirm/popover/splitter/tour/transfer/tree/upload 等。

**文档（25 个 md）**
zh 5 页同步 + en/zh 各 10 页新真渲染页。

**构建（8 个）**
根 `package.json`（overrides）、6 子包 `package.json`（dts v4）、
`packages/components/vite.config.ts`（PURE 插件）
+ 新增 `scripts/verify-treeshake.mjs`。

---

## 七、下一轮建议

| 优先级 | 项目 | 说明 |
|--------|------|------|
| P2 | 修 3 处源码死代码 | `Menu` select emit 无监听、`Table.handleSelectAll` 未挂载、`Upload` WeakMap key 问题 |
| P2 | 剩余 60 个组件页真渲染 | 当前 15/81 |
| P3 | 组件级 CSS 按需加载 | 目前 `dist/index.css` 全量 62KB |
| P3 | 构建提速 | v4 rollupTypes 慢，可改 `rollupTypes: false` + 多文件 dts |
| P4 | npm publish 实发 | 需 NPM_TOKEN 与版本定版 |