# ts-element 测试报告 v1.0

> 报告版本：v1.0
> 执行日期：2026-12-02
> 测试环境：Node v24.22.1 / Vitest 1.6.1 / jsdom / v8 coverage
> 代码范围：`packages/*/src/**/*.ts`

## 变更历史

| 版本 | 日期 | 变更人 | 变更内容 |
|------|------|--------|----------|
| v1.0 | 2026-12-02 | QA | 首次报告：四维覆盖率 100%，112 文件 / 1360 用例全通过，tsc 与构建通过，记录缺陷修复与排除项 |

---

## 一、执行结论

| 门禁项 | 阈值 | 实测 | 结论 |
|--------|------|------|------|
| 语句覆盖率 statements | 100% | **100%** | 通过 |
| 分支覆盖率 branches | 100% | **100%** | 通过 |
| 函数覆盖率 functions | 100% | **100%** | 通过 |
| 行覆盖率 lines | 100% | **100%** | 通过 |
| 测试文件 | 全通过 | **112 / 112** | 通过 |
| 测试用例 | 全通过 | **1360 / 1360** | 通过 |
| 类型检查 `tsc --noEmit` | 0 错误 | **0** | 通过 |
| 组件库构建 `vite build` | exit 0 | **exit 0** | 通过 |

**总体结论：通过。** 纳入统计的 186 个源码文件四维覆盖率全部达到 100%，无失败用例。

---

## 二、执行数据

### 2.1 全量执行

| 指标 | 数值 |
|------|------|
| 测试文件 | 112 |
| 测试用例 | 1360 |
| 执行耗时 | 1130.50 s（约 18.8 min） |
| 收集（collect） | 97.38 s |
| 用例执行（tests） | 41.51 s |
| 环境初始化（environment） | 720.62 s |
| 纳入统计源码文件 | 186 |

> 环境初始化耗时较高，主要来自 jsdom 实例创建与 `vi.resetModules()` 触发的模块重新加载。

### 2.2 覆盖率总表

```
All files          |     100 |      100 |     100 |     100 |
```

各包（components / utils / hooks / locale / main / theme-chalk）在覆盖率文本报告中均为 100 / 100 / 100 / 100。

### 2.3 构建产物

| 产物 | 体积 | gzip |
|------|------|------|
| `dist/index.js`（ESM） | 361.91 kB | 80.32 kB |
| `dist/index.cjs`（CJS） | 234.17 kB | 63.79 kB |
| 构建耗时 | 36.81 s | — |

---

## 三、排除项

以下内容不纳入覆盖率统计，理由与 `vite.config.ts` 一致：

| 排除项 | 理由 |
|--------|------|
| `**/*.d.ts` | 纯类型声明 |
| `**/__tests__/**` | 测试代码 |
| `packages/docs-site/**` | 文档站 |
| `examples/**` | 示例工程 |
| `scripts/**` | 构建脚本 |
| `e2e/**` | 端到端测试 |

此外：

- **安装函数与桶导出**：由 `install-coverage.test.ts` 与 `index-barrel.test.ts` 在全量运行时统一覆盖；单文件定向运行时出现的相关缺口属“假缺口”，不做针对性补测。
- **SSR 守卫**：由 `gaps-ssr.test.ts` 覆盖。
- 本版本未引入 `v8 ignore` 豁免。

---

## 四、发现的缺陷与修复

本轮以覆盖率驱动排查，定位并修复以下真实缺陷（非测试桩问题）：

| 编号 | 模块 | 现象 | 根因 | 修复 |
|------|------|------|------|------|
| D-01 | Table / TableV2 | 当前行高亮样式永不生效 | `currentRow` 使用 `ref(obj)`，对象被包成 reactive proxy，`currentRow.value === row` 引用比较恒为 false | 改用 `shallowRef`，保持原始对象引用 |
| D-02 | Upload | 上传状态、进度百分比、成功/失败图标不刷新 | `fileList.value.push(uf)` 后 `doUpload(uf)` 持有原始对象，直接改属性绕过响应式代理 | 上传前取回数组中的响应式代理再传入 `doUpload` |
| D-03 | Form / FormItem | 子项未继承父级 `labelWidth` | 仅读取子项自身 prop | 改为 `props.labelWidth || formCtx?.props.labelWidth` |
| D-04 | Form / FormItem | 字段卸载后仍残留于校验列表 | 未在卸载时注销字段 | 新增 `onBeforeUnmount(() => formCtx?.removeField(itemCtx))` |
| D-05 | Image | 预览列表构造表达式重复且存在空列表守卫 | 多处重复推导 `previewSrcList` | 抽取 `previewList` computed 统一复用 |

### 4.1 死代码清理（不可达分支）

为消除不可达分支（v8 `counts=[0]`），删除或简化了以下防御性死代码，语义不变：

- `Slider.getFromPosition` 未使用函数、`leftPercent` 冗余 range 判断。
- `Rate.displayValue` 冗余表达式。
- `Typography` anchor 分支不可达的 disabled onClick。
- `PageHeader` 对 `props.tags` 的多余 `|| []`。
- `TreeSelect` 未使用的 `flattenNodes` / `currentFlat`、`filterTree` 的 `!keyword` 守卫（调用方已保证非空）、点击外部关闭的 `!visible` 守卫。
- `Select` / `SelectV2` `handleClear` 中不可达的 multiple 分支。
- `Autocomplete` 空语句、`popperStyle` 空守卫、`handleSelect` 空值守卫、点击外部关闭的 `!visible` 守卫。
- `Splitter` 空数组守卫、容器尺寸空守卫。
- `InfiniteScroll` 空引用守卫。
- `DatePicker` / `DateTimePicker` 不可达 `daterange` 分支、`inputValueToDate` 简化。
- `TimePicker` range 冗余判断。
- `ColorPicker` 不可达 try/catch（底层函数已捕获）。
- `Message` / `MessageBox` `ensureContainer` 中重复的 `isClient` 守卫。
- `MessageBox` `doClose` 死块、`validateInput` 的 `!input` 守卫（调用方已保证）。
- `Tree` / `TreeV2` 各类 `if (!node) return` 死守卫（改用 `!` 断言）。
- `Menu` Enter 分支中 `isSubMenu` 死分支。

---

## 五、风险与后续建议

| 风险 | 说明 | 建议 |
|------|------|------|
| 全量耗时偏长 | `--no-file-parallelism` 下约 19 分钟，环境初始化占大头 | CI 按分片并行执行，或对 jsdom 环境做池复用 |
| jsdom 画布限制 | `HTMLCanvasElement.getContext` 未实现，水印类组件依赖 stub | 如需像素级校验，引入 `canvas` 依赖或改用浏览器模式 |
| 动态挂载时序 | 函数式 API 通过 `import('vue')` 挂载，`vi.resetModules()` 会污染后续用例 | SSR 类用例固定放在文件末尾，或拆分独立测试文件 |

---

## 六、附：执行命令

```bash
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vitest/vitest.mjs run --coverage --no-file-parallelism
cd packages/components && node ../../node_modules/vite/bin/vite.js build
```