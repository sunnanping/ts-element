# ts-element 一体化组件库 · 产品需求文档（PRD v0.1）

> **变更历史**

| 日期 | 版本 | 变更内容 | 依据 |
|------|------|----------|------|
| 2026-12-01 | v0.1 | 首版：承接 BRD v0.1，定义组件库产品能力 PC-01~PC-10 及工程实现策略 | BRD v0.1 |

---

## 文档信息

| 项目 | 内容 |
|------|------|
| 文档名称 | ts-element 一体化组件库 PRD |
| 版本 | v0.1 |
| 编制日期 | 2026-12-01 |
| 承接 BRD | TSElement-一体化组件库BRD-v0.1.md |

---

# 需求追溯矩阵

## 1. 功能需求与产品能力（FR → PC）

| FR | 主归属 BC | 能力简述 | 产品能力编号 (PC) | PRD 落点 | 状态 |
|----|-----------|---------|-------------------|----------|------|
| FR-01 | BC-A3 | Button 组件实现 | PC-03 | §3 | 未拆解 |
| FR-02 | BC-B3 | 定位引擎自研 | PC-01 | §2 | 未拆解 |
| FR-03 | BC-B3 | DateUtil 自研 | PC-01 | §2 | 未拆解 |
| FR-04 | BC-B3 | Validator 自研 | PC-01 | §2 | 未拆解 |
| FR-05 | BC-B3 | ColorUtil 自研 | PC-01 | §2 | 未拆解 |
| FR-06 | BC-A3 | Tooltip 组件实现 | PC-03 | §3 | 未拆解 |
| FR-07 | BC-A3 | Popover 组件实现 | PC-03 | §3 | 未拆解 |
| FR-08 | BC-C3 | Input 组件实现 | PC-04 | §4 | 未拆解 |
| FR-09 | BC-C3 | Select 组件实现 | PC-04 | §4 | 未拆解 |
| FR-10 | BC-D3 | Table 组件实现 | PC-05 | §5 | 未拆解 |
| FR-11 | BC-C3 | Form + FormItem | PC-04 | §4 | 未拆解 |
| FR-12 | BC-A3 | Message/Notification | PC-06 | §6 | 未拆解 |
| FR-13 | BC-A3 | Dialog/Drawer | PC-06 | §6 | 未拆解 |
| FR-14 | BC-A3 | Menu/Tabs | PC-07 | §7 | 未拆解 |
| FR-15 | BC-C3 | DatePicker | PC-04 | §4 | 未拆解 |
| FR-16 | BC-D3 | Pagination | PC-05 | §5 | 未拆解 |
| FR-17 | BC-A3 | Dropdown | PC-07 | §7 | 未拆解 |
| FR-18 | BC-C3 | Cascader | PC-04 | §4 | 未拆解 |
| FR-19 | BC-C3 | Upload | PC-04 | §4 | 未拆解 |
| FR-20 | BC-D3 | Tree | PC-05 | §5 | 未拆解 |
| FR-21 | BC-E3 | VitePress 文档站 | PC-08 | §8 | 未拆解 |
| FR-22 | BC-E3 | 国际化 | PC-09 | §9 | 未拆解 |

## 2. 非功能需求（NFR）

| NFR | 适用 BC 域 | 要求 | 承接 PC | 状态 |
|-----|-----------|------|---------|------|
| NFR-01 | A/C/D | 所有组件 100% TS 类型覆盖 | PC-03~PC-07 | 未启动 |
| NFR-02 | A/C/D | 单测覆盖率 ≥ 80% | PC-03~PC-07 | 未启动 |
| NFR-03 | B | 全量 gzip ≤ 300KB | PC-01 | 未启动 |
| NFR-04 | B | 运行时依赖 ≤ 3 个 | PC-01 | 未启动 |
| NFR-05 | A/E | 首屏 LCP ≤ 1.5s | PC-03, PC-08 | 未启动 |

---

# 产品能力详情

## PC-01 自研工具库（依赖收敛核心）

- **主归属 FR**：FR-02, FR-03, FR-04, FR-05
- **约束来源 NFR**：NFR-03, NFR-04
- **主归属 BC**：BC-B3
- **用户故事**：作为架构师，我希望组件库的第三方运行时依赖尽可能少，以便降低供应链风险

**自研清单**：

| 模块 | 文件 | 行数 | 替代 |
|------|------|------|------|
| `position.ts` | `packages/utils/src/position.ts` | ~800 | @floating-ui/dom |
| `date.ts` | `packages/utils/src/date.ts` | ~600 | dayjs |
| `validator.ts` | `packages/utils/src/validator.ts` | ~1200 | async-validator |
| `color.ts` | `packages/utils/src/color.ts` | ~300 | @ctrl/tinycolor |
| `lodash.ts` | `packages/utils/src/lodash.ts` | ~500 | lodash-es |
| `virtual.ts` | `packages/utils/src/virtual.ts` | ~400 | @tanstack/virtual-core |

**验收标准**：`npm ls` 输出运行时依赖 ≤ 3 个

---

## PC-02 主题系统

- **主归属 BC**：BC-A1
- **约束来源 NFR**：NFR-03

**设计**：

```
packages/theme-chalk/
├── src/
│   ├── src/common/var.css      # CSS 变量定义
│   ├── src/button.css          # 各组件样式
│   ├── src/input.css
│   └── ...
├── gulpfile.ts                  # 构建脚本
└── index.scss
```

**核心设计决策**：
1. 使用 CSS 变量（`--ts-color-primary`）而非 SCSS 变量，支持运行时主题切换
2. 提供明暗两套预设主题
3. 支持 `ConfigProvider` 组件级主题覆盖

---

## PC-03 通用组件

- **主归属 FR**：FR-01, FR-06, FR-07
- **主归属 BC**：BC-A3
- **约束来源 NFR**：NFR-01, NFR-02

**组件清单**：

| 组件 | 关键 API | 复杂度 |
|------|---------|--------|
| Button | type, size, disabled, loading, plain, round, circle | ★★ |
| Icon | name, size, color | ★ |
| Scrollbar | height, width, native | ★★ |
| Link | type, underline, disabled | ★ |
| Space | direction, size, wrap | ★ |
| Tooltip | content, placement, effect, trigger | ★★★ |
| Popover | content, placement, trigger, width | ★★★ |
| Dropdown | trigger, placement, hide-on-click | ★★★ |

**验收标准**：EP 对应组件 props 兼容率 ≥ 95%

---

## PC-04 表单组件

- **主归属 FR**：FR-08, FR-09, FR-11, FR-15, FR-18, FR-19
- **主归属 BC**：BC-C3
- **约束来源 NFR**：NFR-01, NFR-02

**组件清单**：

| 组件 | 关键 API | 复杂度 |
|------|---------|--------|
| Form | model, rules, label-position, inline | ★★★ |
| FormItem | prop, label, rules, required | ★★★ |
| Input | v-model, type, placeholder, maxlength, show-password | ★★ |
| InputNumber | v-model, min, max, step, precision | ★★ |
| Select | v-model, options, multiple, filterable, virtual-scroll | ★★★★ |
| Radio | v-model, label, disabled | ★ |
| Checkbox | v-model, label, disabled, indeterminate | ★ |
| Switch | v-model, active-value, inactive-value | ★★ |
| Slider | v-model, min, max, step, range | ★★ |
| DatePicker | v-model, type (date/datetime/daterange/month/year), value-format | ★★★★ |
| TimePicker | v-model, range, value-format | ★★★ |
| Cascader | v-model, options, props, show-all-levels | ★★★★ |
| Upload | action, multiple, list-type, on-success, on-error | ★★★ |
| Rate | v-model, count, allow-half, disabled | ★★ |
| ColorPicker | v-model, show-alpha, color-format | ★★★ |
| Transfer | v-model, data, titles, filterable | ★★★ |

**验收标准**：所有表单组件支持 `v-model` + TypeScript 类型推断

---

## PC-05 数据展示组件

- **主归属 FR**：FR-10, FR-16, FR-20
- **主归属 BC**：BC-D3
- **约束来源 NFR**：NFR-01, NFR-02

**组件清单**：

| 组件 | 关键 API | 复杂度 |
|------|---------|--------|
| Table | data, columns, stripe, border, virtual-scroll, fixed, tree-props | ★★★★★ |
| Pagination | total, page-size, current-page, layout | ★★ |
| Tag | type, closable, hit | ★ |
| Progress | percentage, type, stroke-width, status | ★★ |
| Badge | value, max, is-dot, hidden | ★★ |
| Avatar | src, size, shape | ★ |
| Skeleton | loading, animated, rows | ★★ |
| Descriptions | column, border, direction | ★★ |
| Result | icon, title, sub-title | ★★ |
| Empty | description, image | ★ |
| Tree | data, props, node-key, default-expanded, draggable | ★★★★ |
| Timeline | mode | ★★ |
| Carousel | height, interval, arrow | ★★★ |
| Container/Row/Col | gutter, span, offset | ★★ |

**验收标准**：Table 10000 行数据滚动 60fps

---

## PC-06 反馈组件

- **主归属 FR**：FR-12, FR-13
- **主归属 BC**：BC-A3

**组件清单**：

| 组件 | 关键 API | 复杂度 |
|------|---------|--------|
| Message | message, type, duration, show-close | ★★ |
| Notification | title, message, type, duration | ★★ |
| Dialog | title, v-model, width, fullscreen, modal | ★★★ |
| Drawer | title, v-model, size, direction, modal | ★★★ |
| MessageBox | alert, confirm, prompt | ★★★ |

**验收标准**：支持函数式调用（`TSElement.Message()`）+ 组件式声明

---

## PC-07 导航组件

- **主归属 FR**：FR-14, FR-17
- **主归属 BC**：BC-A3

**组件清单**：

| 组件 | 关键 API | 复杂度 |
|------|---------|--------|
| Menu | default-active, default-openeds, collapse, unique-opened | ★★★★ |
| MenuItem | index, disabled | ★★ |
| SubMenu | index, disabled, popper-class | ★★★ |
| Tabs | v-model, type, closable, addable | ★★★ |
| TabPane | label, name, disabled, closable | ★★ |
| Breadcrumb | separator | ★★ |
| Steps | active, direction, process-status | ★★ |
| Step | title, description, icon, status | ★ |
| Collapse | v-model, accordion | ★★ |
| CollapseItem | title, name, disabled | ★ |
| DropdownMenu | trigger, placement | ★★★ |
| DropdownItem | command, disabled, divided | ★★ |

**验收标准**：Menu 支持递归子菜单 + 折叠动画

---

## PC-08 文档站

- **主归属 FR**：FR-21
- **主归属 BC**：BC-E3
- **约束来源 NFR**：NFR-05

**技术方案**：VitePress + Markdown 组件注入

```
packages/docs-site/
├── docs/
│   ├── index.md                     # 首页
│   ├── guide/                       # 指南
│   ├── components/                  # 组件文档（每个组件一个 md）
│   │   ├── button.md
│   │   ├── input.md
│   │   └── ...
│   └── en/                          # 英文版
│       ├── components/
│       └── ...
├── .vitepress/
│   ├── config.ts                    # VitePress 配置
│   └── theme/                       # 自定义主题（示例运行容器）
├── playground/                      # 组件示例
│   ├── button/
│   └── ...
└── scripts/
    └── api-extract.ts              # TS 类型 → API 表格生成
```

**核心特性**：
1. 每个组件 md 支持 `::: demo :::` 容器，自动渲染可运行示例
2. `api-extract.ts` 从 TS 类型定义自动生成 Props/Events/Slots 表格
3. 中英文双语，路径 `/zh-CN/components/xxx` 和 `/en/components/xxx`

---

## PC-09 国际化

- **主归属 FR**：FR-22
- **主归属 BC**：BC-E3

**设计**：

```
packages/locale/
├── src/
│   ├── lang/
│   │   ├── zh-cn.ts
│   │   ├── en.ts
│   │   └── index.ts
│   ├── format.ts                    # 数字/日期格式化
│   └── index.ts                     # install 插件
```

**使用方式**：
```ts
import { TSElement } from 'ts-element-ui'
import zhCn from 'ts-element-ui/locale/lang/zh-cn'

app.use(TSElement, { locale: zhCn })
```

---

## PC-10 指令与服务

**指令**：
- `v-loading`：全屏/局部 loading 遮罩
- `v-infinite-scroll`：无限滚动

**服务（Composables）**：
- `useDialog`：Dialog 声明式编程
- `useFormItem`：FormItem 内部逻辑
- `useTable`：Table 内部逻辑
- `useResizeObserver`：尺寸变化监听

---

# 数据契约

组件库项目无数据库表，本节定义**组件 Props 接口契约**（TypeScript 类型定义文件）：

| 类型文件 | 业务含义 | 粒度 | 关联产品能力 |
|---------|---------|------|-------------|
| `packages/components/button/src/types.ts` | Button 组件 Props/Emits 类型 | 组件级 | PC-03 |
| `packages/components/table/src/types.ts` | Table 组件完整类型 | 组件级 | PC-05 |
| `packages/utils/src/types.ts` | 自研工具库通用类型 | 库级 | PC-01 |
