# ts-element 测试用例说明 v1.0

> 文档版本：v1.0
> 编写日期：2026-12-02
> 适用范围：`ts-element-ui` 组件库全量源码（`packages/*/src/**/*.ts`）
> 测试框架：Vitest 1.6.1 + jsdom + v8 coverage

## 变更历史

| 版本 | 日期 | 变更人 | 变更内容 |
|------|------|--------|----------|
| v1.0 | 2026-12-02 | QA | 首次成文：梳理 112 个测试文件、1360 条用例的组织方式、覆盖策略与排除项 |

---

## 一、目标与范围

### 1.1 质量目标

| 指标 | 目标 | 说明 |
|------|------|------|
| 语句覆盖率 | 100% | v8 statements |
| 分支覆盖率 | 100% | v8 branches |
| 函数覆盖率 | 100% | v8 functions |
| 行覆盖率 | 100% | v8 lines |
| 类型检查 | 0 错误 | `tsc --noEmit` |
| 构建 | 成功 | `packages/components` 下 `vite build` |

覆盖率统计范围由根目录 `vite.config.ts` 的 `test.coverage.include` 控制：`packages/*/src/**/*.ts`。四维阈值均为 100，未达标时 vitest 以非零码退出。

### 1.2 统计范围排除项

| 排除项 | 原因 |
|--------|------|
| `**/*.d.ts` | 纯类型声明，无运行时代码 |
| `**/__tests__/**` | 测试代码本身不纳入覆盖率 |
| `packages/docs-site/**` | 文档站，不属于发布库源码 |
| `examples/**` | 示例工程 |
| `scripts/**` | 构建/维护脚本 |
| `e2e/**` | 端到端测试，另由 Playwright 负责 |

---

## 二、测试文件组织

测试统一放在 `packages/components/__tests__/`，按职责分为三类。

### 2.1 组件行为基线用例（`<Component>.test.ts`）

每个组件一个文件，覆盖公开 API 的主干路径：渲染、props 生效、事件抛出、插槽、禁用态。这类文件是回归保护网，共 80 余个。

### 2.2 覆盖率补齐用例（`gaps-*.test.ts`）

针对基线用例未覆盖的分支、异常路径、SSR 守卫、安装函数等，按组件族归并，避免碎片化：

| 文件 | 覆盖组件 / 主题 |
|------|------------------|
| `gaps-simple.test.ts` | Alert、Avatar、Badge、Breadcrumb、Button、Card、Calendar、Color |
| `gaps-simple2.test.ts` | Affix、Anchor、Backtop、Border、Progress、Radio、Segmented、Steps、Skeleton、Empty、Descriptions、Checkbox、Collapse |
| `gaps-small3.test.ts` | Grid、Icon、Space、Tabs、InputTag、Watermark、Pagination、vInfiniteScroll、vLoading 等分支路径 |
| `gaps-form-controls.test.ts` | Rate、Switch、InputOTP、Input、InputNumber、Slider |
| `gaps-display.test.ts` | Image、PageHeader、Timeline、Carousel、Typography |
| `gaps-menu.test.ts` | Menu、SubMenu、MenuItem（键盘导航、唯一展开、上下文） |
| `gaps-selects.test.ts` | Select、SelectV2、TreeSelect、Cascader、Autocomplete |
| `gaps-tree.test.ts` | Tree、TreeV2（勾选级联、虚拟滚动、nodeKey） |
| `gaps-overlays.test.ts` | Dropdown、ColorPicker、DatePicker、DateTimePicker、TimePicker、TimeSelect |
| `gaps-overlay1.test.ts` | Tooltip、Popconfirm、Popover 及弹层防御路径 |
| `gaps-overlay2.test.ts` | Dialog、Drawer |
| `gaps-heavy1.test.ts` | Pagination、Scrollbar、Watermark |
| `gaps-data.test.ts` | Table、TableV2、Transfer、Tour |
| `gaps-misc.test.ts` | Form、InfiniteScroll、Splitter、Message、Notification、MessageBox 及函数式 API 的 SSR 守卫 |
| `gaps-ssr.test.ts` | 组件 `setup` 在无 `window` 环境下的渲染函数 |
| `install-coverage.test.ts` | 全部 `installXxx` 安装函数 |
| `index-barrel.test.ts` | 各包 `index.ts` 桶导出 |

### 2.3 工具与基础设施用例

| 文件 | 覆盖对象 |
|------|----------|
| `utils-color.test.ts` | 颜色解析、转换、调色板生成 |
| `utils-date.test.ts` | 日期解析、格式化、加减、差值、相对时间 |
| `utils-dom.test.ts` / `utils-position.test.ts` | class/style/几何工具、定位与自动更新 |
| `utils-lodash.test.ts` | debounce/throttle/深拷贝/类型判断等 |
| `utils-validator.test.ts` | 校验规则、类型/枚举/正则/范围/格式 |
| `utils-virtual.test.ts` | 虚拟列表 |
| `hooks-core.test.ts` / `hooks-composables.test.ts` | 组合式函数 |
| `locale.test.ts` / `main-theme.test.ts` / `directives.test.ts` | 国际化、主题与主入口、指令 |
| `color-picker-panel.test.ts` / `date-picker-panel.test.ts` / `config-provider.test.ts` | 面板类与配置注入 |

---

## 三、关键场景设计

### 3.1 SSR

- `gaps-ssr.test.ts` 在 `window === undefined` 时加载组件并调用 `setup`，断言返回渲染函数，覆盖各组件的 `if (!isClient) return () => null` 守卫。
- 函数式 API（`showMessage` / `showNotification` / `alert` / `prompt`）的 SSR 分支单独放在 `gaps-misc.test.ts` 文末的 `Functional API SSR guards`，**必须排在所有依赖动态 `import('vue')` 挂载的用例之后**，因为 `vi.resetModules()` 会让后续 `import('vue')` 拿到新的 Vue 模块实例，导致 `createApp` 无法渲染旧实例定义的组件。

### 3.2 弹层与定位

- 通过 `vi.hoisted` + `vi.mock('@ts-element-ui/utils')` 注入 `computePosition` 抛错、`createAutoUpdate`/`cleanup` 等，覆盖定位异常分支。
- 用真实的 `mouseenter` / `click` / `keydown` 驱动展开、收起、点击外部关闭。

### 3.3 键盘与焦点

- Menu/Tree/Select 等：`Home`、`End`、`ArrowUp/Down/Left/Right`、`Enter`、`Escape`。
- 焦点断言使用 `vi.spyOn(element, 'focus')`。

### 3.4 受控与响应式

- 表单：`model`、`rules`、`labelWidth` 继承、字段卸载注销。
- 表格当前行：`Table`/`TableV2` 的 `currentRow` 必须用 `shallowRef`，否则对象被 `reactive` 代理后引用不相等，当前行高亮永远不生效。
- 上传：`doUpload` 必须接收 `fileList` 中的响应式代理，否则状态/进度变更不会触发视图更新。

### 3.5 定时器与异步

- `vi.useFakeTimers()` + `vi.advanceTimersByTime(300)` 驱动动画/自动关闭。
- `requestAnimationFrame` 用同步回调 stub，使 `nextFrame`（两次 rAF）在测试中同步完成。
- 动态 `import('vue')` 挂载需 `await flush()`（多次 `Promise.resolve()` + `nextTick`）。

---

## 四、运行方式

```bash
# 全量 + 覆盖率
node node_modules/vitest/vitest.mjs run --coverage --no-file-parallelism

# 单文件定向
node node_modules/vitest/vitest.mjs run packages/components/__tests__/gaps-misc.test.ts --coverage

# 类型检查 / 构建
node node_modules/typescript/bin/tsc --noEmit
cd packages/components && node ../../node_modules/vite/bin/vite.js build
```

> Windows PowerShell 下把输出一次性落盘再读取（`*> log`），避免管道提前关闭进程导致 `coverage/coverage-final.json` 未生成。

---

## 五、排除与豁免说明

| 类型 | 说明 |
|------|------|
| 安装函数 / 桶导出 | 由 `install-coverage.test.ts`、`index-barrel.test.ts` 在全量运行时覆盖，定向单文件运行时出现的“假缺口”不追 |
| SSR 守卫 | 由 `gaps-ssr.test.ts` 覆盖，定向运行不追 |
| `(empty-report)` | v8 对空模块生成的占位函数，随全量运行消除 |

本版本未新增 `v8 ignore` 注释；所有未覆盖分支通过补测或删除不可达死代码消除。