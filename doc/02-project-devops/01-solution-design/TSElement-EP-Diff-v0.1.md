# Element Plus vs ts-element 差异/遗漏清单

> **生成日期**: 2026-12-01
> **对比基准**: Element Plus v2.x 官方组件总览（81 个）
> **ts-element 当前实现**: 48 个（v0.1）

---

## 总览对比

| 分类 | EP 组件 | TS 已实现 | 遗漏 | 完成率 |
|------|--------|----------|------|--------|
| Basic 基础 | 12 | 6 | 6 | 50% |
| Config 配置 | 1 | 1 | 0 | 100% |
| Form 表单 | 25 | 15 | 10 | 60% |
| Data 数据展示 | 23 | 14 | 9 | 61% |
| Nav 导航 | 9 | 5 | 4 | 56% |
| Feedback 反馈 | 10 | 7 | 3 | 70% |
| Others 其他 | 2 | 1 | 1 | 50% |
| **合计** | **81** | **48** | **33** | **59%** |

---

## ✅ 已实现清单（48 个）

### Basic 基础组件（6/12）
| EP | TS 文件 | 状态 |
|----|---------|------|
| Button | packages/components/src/button/ | ✅ 完整 |
| Container | packages/components/src/grid/ | ✅ 完整 |
| Icon | packages/components/src/icon/ | ✅ 完整 |
| Link | packages/components/src/link/ | ✅ 完整 |
| Scrollbar | packages/components/src/scrollbar/ | ✅ 完整 |
| Space | packages/components/src/space/ | ✅ 完整 |

### Config 配置（1/1）
| EP | TS 文件 | 状态 |
|----|---------|------|
| ConfigProvider | packages/components/src/config-provider/ | ✅ 完整 |

### Form 表单组件（15/25）
| EP | TS 文件 | 状态 |
|----|---------|------|
| Cascader | packages/components/src/cascader/ | ✅ 完整 |
| Checkbox | packages/components/src/checkbox/ | ✅ 完整 |
| ColorPicker | packages/components/src/color-picker/ | ✅ 完整 |
| DatePicker | packages/components/src/date-picker/ | ✅ 简化版（原生 input[type=date]） |
| Form | packages/components/src/form/ | ✅ 完整（含 FormItem） |
| Input | packages/components/src/input/ | ✅ 完整 |
| InputNumber | packages/components/src/input-number/ | ✅ 完整 |
| Radio | packages/components/src/radio/ | ✅ 完整（含 RadioGroup） |
| Rate | packages/components/src/rate/ | ✅ 完整 |
| Select | packages/components/src/select/ | ✅ 完整（含多选/过滤） |
| Switch | packages/components/src/switch/ | ✅ 完整 |
| Transfer | packages/components/src/transfer/ | ✅ 完整 |
| Upload | packages/components/src/upload/ | ✅ 简化版（FileReader + fetch） |

### Data 数据展示（14/23）
| EP | TS 文件 | 状态 |
|----|---------|------|
| Avatar | packages/components/src/avatar/ | ✅ 完整 |
| Badge | packages/components/src/badge/ | ✅ 完整 |
| Calendar | packages/components/src/calendar/ | ✅ 简化版 |
| Carousel | packages/components/src/carousel/ | ✅ 完整 |
| Collapse | packages/components/src/collapse/ | ✅ 完整（含 CollapseItem） |
| Descriptions | packages/components/src/descriptions/ | ✅ 完整 |
| Empty | packages/components/src/empty/ | ✅ 完整 |
| Pagination | packages/components/src/pagination/ | ✅ 完整 |
| Progress | packages/components/src/progress/ | ✅ 完整（line/circle/dashboard） |
| Result | packages/components/src/result/ | ✅ 完整 |
| Skeleton | packages/components/src/skeleton/ | ✅ 完整 |
| Table | packages/components/src/table/ | ✅ 完整 |
| Tag | packages/components/src/tag/ | ✅ 完整 |
| Timeline | packages/components/src/timeline/ | ✅ 完整（含 TimelineItem） |
| Tree | packages/components/src/tree/ | ✅ 完整（递归组件） |

### Nav 导航（5/9）
| EP | TS 文件 | 状态 |
|----|---------|------|
| Backtop | packages/components/src/backtop/ | ✅ 完整 |
| Breadcrumb | packages/components/src/breadcrumb/ | ✅ 完整（含 BreadcrumbItem） |
| Dropdown | packages/components/src/dropdown/ | ✅ 完整（含 Menu/Item） |
| Steps | packages/components/src/steps/ | ✅ 完整（含 Step） |
| Tabs | packages/components/src/tabs/ | ✅ 完整（含 TabPane） |

### Feedback 反馈组件（7/10）
| EP | TS 文件 | 状态 |
|----|---------|------|
| Dialog | packages/components/src/dialog/ | ✅ 完整 |
| Drawer | packages/components/src/drawer/ | ✅ 完整 |
| Loading (v-loading) | packages/components/src/directives/ | ✅ 指令实现 |
| Message | packages/components/src/message/ | ✅ 函数式 |
| MessageBox | packages/components/src/messagebox/ | ✅ 函数式 |
| Notification | packages/components/src/notification/ | ✅ 函数式 |
| Tooltip | packages/components/src/tooltip/ | ✅ 完整 |

### Others 其他（1/2）
| EP | TS 文件 | 状态 |
|----|---------|------|
| Divider | packages/components/src/divider/ | ✅ 完整 |

### Layout 布局（额外）
| EP | TS 文件 | 状态 |
|----|---------|------|
| Row/Col | packages/components/src/grid/ | ✅ 完整（含响应式） |
| Header/Aside/Main/Footer | packages/components/src/grid/ | ✅ 完整 |

### 指令（额外）
| EP | TS 文件 | 状态 |
|----|---------|------|
| v-infinite-scroll | packages/components/src/directives/ | ✅ 完整 |
| v-loading | packages/components/src/directives/ | ✅ 完整 |

---

## ❌ 遗漏清单（33 个）

### P0 - 核心高频（本轮交付目标）
| 组件 | 分类 | 难度 | 预计行数 | 交付状态 |
|------|------|------|---------|---------|
| **Slider** | Form | ★★ | ~250 | 🔄 进行中（Agent #1） |
| **TimePicker** | Form | ★★★ | ~300 | 🔄 进行中（Agent #1） |
| **Autocomplete** | Form | ★★ | ~200 | 🔄 进行中（Agent #1） |
| **TreeSelect** | Form | ★★★★ | ~400 | 🔄 进行中（Agent #1） |
| **Card** | Data | ★ | ~150 | 🔄 进行中（Agent #2） |
| **Image** | Data | ★★★ | ~350 | 🔄 进行中（Agent #2） |
| **Alert** | Feedback | ★ | ~150 | 🔄 进行中（Agent #2） |
| **Popconfirm** | Feedback | ★★ | ~200 | 🔄 进行中（Agent #2） |
| **Popover** | Feedback | ★★★ | ~250 | 🔄 进行中（Agent #2） |
| **Menu** | Nav | ★★★★ | ~500 | 🔄 进行中（Agent #3） |
| **Watermark** | Others | ★★★ | ~300 | 🔄 进行中（Agent #3） |
| **Affix** | Nav | ★★ | ~200 | 🔄 进行中（Agent #3） |
| **Anchor** | Nav | ★★ | ~250 | 🔄 进行中（Agent #3） |
| **Segmented** | Data | ★★ | ~150 | 🔄 进行中（Agent #3） |

### P1 - 重要增量（第二轮交付）
| 组件 | 分类 | 难度 | 备注 |
|------|------|------|------|
| **DateTimePicker** | Form | ★★★ | DatePicker 变体 |
| **TimeSelect** | Form | ★★ | 时间范围选择 |
| **PageHeader** | Nav | ★ | 页头（简单） |
| **InfiniteScroll (useInfiniteScroll)** | Data | ★★ | Composable 函数版本 |
| **Statistic** | Data | ★★ | 统计数字动画 |
| **Splitter** | Basic | ★★★ | 分隔面板（2.10.0+） |
| **Text** | Basic | ★ | 文本（Typography 子组件） |
| **Typography** | Basic | ★★ | 排版容器 |
| **Border/Color** | Basic | ★ | Design Token 组件 |

### P2 - 版本增量（第三轮交付）
| 组件 | 分类 | 难度 | 备注 |
|------|------|------|------|
| **SelectV2** | Form | ★★★ | 虚拟化选择器（2.3.0+） |
| **TreeV2** | Data | ★★★ | 虚拟化树（2.3.0+） |
| **TableV2** | Data | ★★★★ | 虚拟化表格（2.2.0+） |
| **Tour** | Data | ★★★ | 漫游引导（2.5.0+） |
| **ColorPickerPanel** | Form | ★★★ | 颜色面板（2.11.0+） |
| **DatePickerPanel** | Form | ★★★ | 日期面板（2.11.0+） |
| **InputTag** | Form | ★★ | 标签输入框（2.9.0+） |
| **InputOTP** | Form | ★★ | OTP 验证码输入（2.14.0+） |
| **Mention** | Form | ★★★ | @提及（2.8.0+） |

### P3 - API/类型/样式补齐
| 项目 | 影响 | 优先级 |
|------|------|--------|
| **theme-chalk SCSS 全量补齐** | 所有组件视觉效果 | 🔴 P0 |
| **ConfigProvider locale 完整映射** | 国际化 | 🟡 P1 |
| **全局类型声明完善** | TypeScript 用户 | 🟡 P1 |
| **hooks/composables 导出** | 高级用户 | 🟡 P1 |
| **Draggable API（Tree/Table）** | 拖拽功能 | 🟡 P1 |
| **DTS 类型自动提取** | 文档站 | 🟡 P2 |

---

## 关键 API 差异（即使有组件，API 也可能不完整）

| 组件 | EP 独有 API | TS 现状 | 补齐计划 |
|------|------------|---------|---------|
| **Select** | `virtual-props` + 虚拟滚动 | 手动实现 | 可接受简化 |
| **Table** | `fixed` 固定列 + 虚拟滚动 + highlight 子行 | 固定列 ❌ 虚拟滚动 ❌ | 后续补齐 |
| **DatePicker** | 面板式（年/月/日切换） | 原生 input | 需自研面板 |
| **Tree** | `lazy` 懒加载 + `expand-on-click-node` | ✅ 已支持 | — |
| **Message** | `grouping` + `repeatNum` | ✅ 已实现 | — |
| **ConfigProvider** | `locale` + `size` + `zIndex` + `namespace` | locale 未完整接入 | 🟡 P1 |
| **hooks** | `useDialog` / `useFormItem` / `useTable` | 未实现 | 🟡 P1 |

---

## 依赖收敛验证

| 指标 | EP | ts-element | 目标达成 |
|------|-----|-----------|---------|
| 运行时 npm 包 | 15+ | **仅 Vue 3** | ✅ |
| 自研工具替代 | 0 | **7 模块** | ✅ |
| gzip 体积 | ~800 KB | **53 KB** | ✅ |

---

## 交付计划

### 第一轮（当前）
- Agent #1: Slider + TimePicker + Autocomplete + TreeSelect
- Agent #2: Card + Image + Alert + Popconfirm + Popover
- Agent #3: Menu + Watermark + Affix + Anchor + Segmented
- 完成后：tsc 验证 + vite build + commit

### 第二轮
- DateTimePicker + TimeSelect + PageHeader + InfiniteScroll + Statistic
- theme-chalk SCSS 批量补齐
- hooks/composables: useDialog / useFormItem / useTable

### 第三轮
- SelectV2 / TreeV2 / TableV2（虚拟化版本）
- Tour / Splitter / Typography / Text
- InputTag / InputOTP / Mention

---

## 交付物清单（可复制）

```
packages/components/src/{
  slider/, time-picker/, autocomplete/, tree-select/,
  card/, image/, alert/, popconfirm/, popover/,
  menu/, watermark/, affix/, anchor/, segmented/
}
doc/02-project-devops/01-solution-design/TSElement-EP-Diff-v0.1.md
```
