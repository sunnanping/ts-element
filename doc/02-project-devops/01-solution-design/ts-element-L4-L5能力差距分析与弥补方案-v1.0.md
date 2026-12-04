# ts-element L4 面板层 / L5 极端场景 能力差距分析与弥补方案

- 版本：v1.0
- 范围：`packages/components/src` 下 81 个组件
- 方法：源码只读审计 + 逐条证据定位（文件:行号），不采信 README 宣称值
- 结论口径：**L1 接口 / L2 视觉 / L3 交互 / L4 面板 / L5 极端场景** 五层能力模型

---

## 0. 摘要

ts-element 在 L1（组件名、Props、事件签名）与 L2（默认视觉、主题变量）基本对齐 Element Plus，
但在 L3 之上出现明显断层：

| 层级 | 判定 | 说明 |
| --- | --- | --- |
| L1 接口层 | 基本对齐 | 81 个组件名与主 Props 面覆盖 |
| L2 视觉层 | 对齐 | CSS 变量 + element 预设复刻 |
| L3 交互层 | 部分对齐 | Select/Tabs/Dialog 有键盘与焦点处理，多数组件缺失 |
| **L4 面板层** | **差距明显** | 日期/时间/颜色选择器退化为原生控件；存在「写了面板但没接入」的情况 |
| **L5 极端场景** | **差距明显** | Table 无固定列实现、Tree 的 `draggable` 是死属性、Upload 无分片 |

两个**必须在下一个补丁版本修复的「虚假能力」**（属性存在但无实现）：

1. `Table` 的 `fixed` 列属性 —— 声明了 `fixed?: boolean | 'left' | 'right'`，但无任何偏移/吸附逻辑
2. `Tree` 的 `draggable` 属性 —— 声明了 `draggable`，但没有 dragstart/dragover/drop 处理

这类问题比「功能缺失」更严重：用户按文档传参不会报错，但界面毫无变化，属于静默失败。

### 0.1 实施状态（截至 v1.3.0）

本报告提出的弥补方案已按版本落地，状态如下：

| 能力 | 计划 | 状态 | 说明 |
| --- | --- | --- | --- |
| Table `fixed` 固定列 | v1.0.1 | ✅ 已实现 | sticky 左右偏移累加、表头/表体分层 z-index、内侧阴影 |
| Tree `draggable` | v1.0.1 | ✅ 已清理 | 确认零引用后移除，避免静默失败 |
| 死属性检查 | v1.0.1 | ✅ 已落地 | `scripts/check-dead-props.mjs`，v1.3.0 时扫描出的死属性已全部实现，报告归零 |
| DatePicker 面板化 | v1.1 | ✅ 已实现 | 复用 DatePickerPanel，day/month/year 三视图、范围双面板、disabledDate、computePosition |
| TimePicker 三列面板 | v1.1 | ✅ 已实现 | 时/分/秒列、点击即选、↑↓←→ 键盘、native 回退 |
| ColorPicker HSV | v1.1 | ✅ 已实现 | S-V 二维区 + 色相/透明度滑条，与 HEX、预设双向同步 |
| Cascader 搜索/懒加载 | v1.1 | ✅ 已实现 | 递归过滤 + 扁平路径展示、lazy/lazyLoad |
| Mention 定位/键盘 | v1.1 | ✅ 已实现 | computePosition + ↑↓/Enter/Esc |
| Table 树形/合并/多级表头/列宽 | v1.2 | ✅ 已实现 | rowKey/treeProps/defaultExpandAll、span-method、children 多级表头、resizable |
| TreeV2 懒加载/过滤 | v1.2 | ✅ 已实现 | lazy/load、filterNodeMethod + expose filter |
| Upload 分片/重试 | v1.3 | ✅ 已实现 | chunked/chunkSize/maxRetries/httpRequest、合并请求、指数退避、abort |
| Carousel 垂直/手势 | v1.3 | ✅ 已实现 | direction + pointer 手势（15% 阈值） |
| Slider 垂直/键盘 | v1.3 | ✅ 已实现 | vertical + role/aria + Home/End |
| Image 懒加载/缩放 | v1.3 | ✅ 已实现 | IntersectionObserver + SSR 守卫、previewSrcList、缩放旋转 |
| Scrollbar 横向/常显 | v1.3 | ✅ 已实现 | 横向 thumb 与轨道跳转、always |
| Table 行列虚拟、多级表头跨列合并 | v2.0 | 🔜 未开始 | 需要独立设计，涉及渲染架构调整 |
| 历史死属性逐个处理 | v1.3 | ✅ 已实现 | 41 个「已声明未实现」props 全部补上真实行为，`check:dead-props` 归零 |

结论更新：L4 面板层的核心短板已在 v1.1 补齐；L5 的常见中后台场景（固定列、树形表格、大文件上传、虚拟列表）在 v1.2–v1.3 达到可用水平。剩余差距集中在超大表格的列虚拟与多级表头跨列合并。

---

## 1. L4 面板层差距

### 1.1 逐组件对照

| 组件 | 当前实现 | 已实现能力 | 主要缺失 | 深度 |
| --- | --- | --- | --- | --- |
| DatePicker | 原生 `input[type=date]`（[DatePicker.ts L114-L118](file:///d:/project/trae/ui/ts-element/packages/components/src/date-picker/DatePicker.ts#L114-L118)、[L261](file:///d:/project/trae/ui/ts-element/packages/components/src/date-picker/DatePicker.ts#L261)、[L276](file:///d:/project/trae/ui/ts-element/packages/components/src/date-picker/DatePicker.ts#L276)） | 单日、双原生 input 拼范围、shortcuts | 自绘日历面板未接入、月/年视图、范围联动、禁用日期函数、快捷键、`picker-options` | L1 |
| DatePickerPanel | 自绘 42 格月历（[DatePickerPanel.ts L83-L113](file:///d:/project/trae/ui/ts-element/packages/components/src/date-picker-panel/DatePickerPanel.ts#L83-L113)） | 月历网格、前后月切换、`disabledDate`、今日按钮 | 年/月/多选视图、范围双面板、周起始配置、`260px` 固定宽（[L238-L271](file:///d:/project/trae/ui/ts-element/packages/components/src/date-picker-panel/DatePickerPanel.ts#L238-L271)） | L3 |
| TimePicker | 原生 `input[type=time]`（[TimePicker.ts L83-L87](file:///d:/project/trae/ui/ts-element/packages/components/src/time-picker/TimePicker.ts#L83-L87)） | 单值/范围、clear | 三列滚动选择面板、步进、禁用时段、`arrow-control` | L1 |
| DateTimePicker | 原生 `input[type=datetime-local]` | 单值、范围 | 日期+时间联合面板 | L1 |
| TimeSelect | 生成的固定列表 | 起止/步进 | 任意格式、禁用项 | L2 |
| ColorPicker | 预设色板 + 原生 `input[type=color]` + HEX 输入（[ColorPicker.ts L182-L276](file:///d:/project/trae/ui/ts-element/packages/components/src/color-picker/ColorPicker.ts#L182-L276)） | 40 色预设、HEX、清空 | HSV 色域面板、透明度滑条、取色器、预定义色块自定义 | L2 |
| ColorPickerPanel | 原生 `input[type=color]` 为核心（[ColorPickerPanel.ts L89](file:///d:/project/trae/ui/ts-element/packages/components/src/color-picker-panel/ColorPickerPanel.ts#L89)） | 原生取色 | 与 ColorPicker 同 | L2 |
| Cascader | 三列级联 | `emitPath`、`checkStrictly` | 懒加载、搜索过滤（`filterable` 已声明但未见输入框绑定）、多选、动态加载 | L3 |
| Mention | 绝对定位列表（[Mention.ts L47](file:///d:/project/trae/ui/ts-element/packages/components/src/mention/Mention.ts#L47)） | 基础候选列表 | 浮层翻转定位、键盘上下选择、`@` 触发字符定位、异步加载 | L1 |
| Select | 自绘下拉 | 远程搜索、标签折叠、`ArrowDown` 键盘（[Select.ts L31](file:///d:/project/trae/ui/ts-element/packages/components/src/select/Select.ts#L31)、[L71](file:///d:/project/trae/ui/ts-element/packages/components/src/select/Select.ts#L71)、[L290](file:///d:/project/trae/ui/ts-element/packages/components/src/select/Select.ts#L290)） | 虚拟化（由 SelectV2 承担）、分组选项、可创建选项 | L4 |
| TreeSelect | 递归树 + 下拉 | 单选/多选、`checkStrictly` | 过滤、虚拟化、懒加载 | L3 |
| Autocomplete | 静态/异步建议 | 键盘导航 | 自定义模板、远程防抖策略 | L3 |

### 1.2 三个关键问题

**问题一：面板组件存在但未接入**

`DatePickerPanel` 是一个可用的月历面板（42 格、月切换、禁用日期），但 [DatePicker.ts](file:///d:/project/trae/ui/ts-element/packages/components/src/date-picker/DatePicker.ts) 中没有任何对它的引用，弹出层直接渲染原生 `input[type=date]`。

这意味着：
- 用户看到的是浏览器原生日历，各浏览器外观/行为不一致（Chrome、Safari、Firefox 差异大）
- 无法实现「禁用某天」「快捷范围」「双面板范围选择」
- 已有的面板代码是沉没成本

**问题二：原生控件导致的能力天花板**

时间类四个组件（TimePicker / DateTimePicker / TimeSelect / DatePicker）全部依赖原生输入控件。原生控件的硬限制：

| 限制 | 后果 |
| --- | --- |
| 无法设置可用时段 | 排班、预约类场景不可用 |
| 无法禁用日期 | 只能靠 `min/max` 粗粒度限制 |
| 样式不可完全控制 | 主题化后控件仍是浏览器原生外观 |
| 移动端触发系统弹窗 | 与组件库其余交互风格割裂 |

**问题三：Mention 无定位与键盘**

面板是 `position: absolute` 的普通 div，未使用项目已有的 [position.ts](file:///d:/project/trae/ui/ts-element/packages/utils/src/position.ts)（12 方位 + 自动翻转），也未绑定键盘事件。在输入框靠近视口底部时会溢出屏幕。

---

## 2. L5 极端场景差距

### 2.1 逐组件对照

| 组件 | 当前实现 | 已实现 | 关键缺失 | 复杂度 |
| --- | --- | --- | --- | --- |
| Table | 原生 table 渲染（[Table.ts L117-L183](file:///d:/project/trae/ui/ts-element/packages/components/src/table/Table.ts#L117-L183)） | 选择列、展开行、`formatter`、客户端排序、汇总行、loading | **固定列（属性存在但无实现）**、合并单元格、树形数据、行列虚拟、多级表头、列宽拖拽、行拖拽、单元格编辑、服务端排序筛选 | 高 |
| TableV2 | `createFixedVirtual` 虚拟行（[TableV2.ts L120-L127](file:///d:/project/trae/ui/ts-element/packages/components/src/table-v2/TableV2.ts#L120-L127)） | 真实虚拟滚动、左右固定列偏移计算（[L194-L220](file:///d:/project/trae/ui/ts-element/packages/components/src/table-v2/TableV2.ts#L194-L220)）、sticky 表头（[L251](file:///d:/project/trae/ui/ts-element/packages/components/src/table-v2/TableV2.ts#L251)） | 行高自适应（仅固定 `rowHeight`）、动态列宽、多级表头、跨列合并 | 中 |
| Tree | 递归渲染（[Tree.ts L234-L252](file:///d:/project/trae/ui/ts-element/packages/components/src/tree/Tree.ts#L234-L252)） | 选中、半选、`checkStrictly` | **`draggable` 死属性（[L88](file:///d:/project/trae/ui/ts-element/packages/components/src/tree/Tree.ts#L88)）**、懒加载、节点过滤、虚拟滚动 | 高 |
| TreeV2 | 扁平化 + 虚拟（[TreeV2.ts L165](file:///d:/project/trae/ui/ts-element/packages/components/src/tree-v2/TreeV2.ts#L165)、[L182-L184](file:///d:/project/trae/ui/ts-element/packages/components/src/tree-v2/TreeV2.ts#L182-L184)） | 真实虚拟滚动 | 懒加载、过滤、拖拽 | 中 |
| SelectV2 | `createFixedVirtual`（[SelectV2.ts L80-L88](file:///d:/project/trae/ui/ts-element/packages/components/src/select-v2/SelectV2.ts#L80-L88)） | 真实虚拟化、远程搜索 | 分组虚拟、标签折叠与虚拟叠加 | 中 |
| Upload | XHR 单文件（[Upload.ts L81-L134](file:///d:/project/trae/ui/ts-element/packages/components/src/upload/Upload.ts#L81-L134)） | 拖拽区域（[L260-L264](file:///d:/project/trae/ui/ts-element/packages/components/src/upload/Upload.ts#L260-L264)）、`abort`、多文件、进度 | 分片、断点续传、失败重试、目录上传、缩略图、图片压缩、自定义 http-request | 高 |
| Carousel | 单轴位移 | `loop`（[Carousel.ts L26](file:///d:/project/trae/ui/ts-element/packages/components/src/carousel/Carousel.ts#L26)）、自动播放、指示点 | 垂直方向、触摸滑动、卡片化、无缝循环（当前是跳回） | 中 |
| Slider | 鼠标拖拽 | `range`（[Slider.ts L34](file:///d:/project/trae/ui/ts-element/packages/components/src/slider/Slider.ts#L34)）、`marks`（[L49](file:///d:/project/trae/ui/ts-element/packages/components/src/slider/Slider.ts#L49)、[L222-L246](file:///d:/project/trae/ui/ts-element/packages/components/src/slider/Slider.ts#L222-L246)） | 垂直方向、键盘操作、输入框联动、吸附 | 低 |
| Pagination | 分页列表（[Pagination.ts L86](file:///d:/project/trae/ui/ts-element/packages/components/src/pagination/Pagination.ts#L86)） | 省略号折叠、`pagerCount`、jumper、sizes（[L204](file:///d:/project/trae/ui/ts-element/packages/components/src/pagination/Pagination.ts#L204)） | 省略号点击展开、简单模式 | 低 |
| Transfer | 双栏穿梭 | 过滤（[Transfer.ts L26](file:///d:/project/trae/ui/ts-element/packages/components/src/transfer/Transfer.ts#L26)）、`targetOrder`（[L38](file:///d:/project/trae/ui/ts-element/packages/components/src/transfer/Transfer.ts#L38)） | 分页、拖拽排序、自定义列渲染 | 中 |
| Image | 预览层 | 加载/错误插槽、预览 | 懒加载、缩放旋转、多图切换、`preview-src-list` 键盘 | 低 |
| Scrollbar | 自定义 thumb | 纵向拖拽 | 横向、`always`、原生滚动同步边界 | 低 |

### 2.2 「虚假能力」清单（最高优先级）

| 组件 | 属性 | 现状 | 风险 |
| --- | --- | --- | --- |
| Table | `fixed` | 仅声明（[Table.ts L9](file:///d:/project/trae/ui/ts-element/packages/components/src/table/Table.ts#L9)），无 offset/sticky 实现 | 用户传 `fixed` 无任何效果，误以为已固定 |
| Tree | `draggable` | 仅声明（[Tree.ts L88](file:///d:/project/trae/ui/ts-element/packages/components/src/tree/Tree.ts#L88)），无拖拽事件 | 拖拽完全无效，且无提示 |

对比之下，TableV2 的 `fixed` 是**真实现**（左右偏移累计 + sticky 表头），同一组件库内两个 Table 行为不一致，会加剧困惑。

### 2.3 影响面

| 场景 | 受影响组件 | 用户感知 |
| --- | --- | --- |
| 中后台列表页（90% 项目必备） | Table 固定列、树形数据、合并单元格 | 无法实现「左固定勾选列 + 右固定操作列」这一最常见布局 |
| 日程/预约/排班 | DatePicker / TimePicker | 无法做到「只能选未来 7 天」「9:00-18:00 可约」 |
| 大数据列表 | Table（非 V2） | 万行卡顿 |
| 后台文件管理 | Upload | 大文件上传必然超时失败 |
| 组织架构/权限树 | Tree | 无法拖拽调整层级 |

---

## 3. 弥补方案

原则：
1. **先诚实，再增强** —— 未实现的能力先移除属性或标注 `@experimental`，杜绝静默失败
2. **复用已有资产** —— `position.ts` / `virtual.ts` / `date.ts` / `color.ts` 已具备，不需要引入第三方
3. **V2 优先** —— Table/Tree/Select 的虚拟化版本基础更好，新能力优先落在 V2 上

### 3.1 P0：消除虚假能力（复杂度 S，必须先做）

| 项 | 方案 | 验收 |
| --- | --- | --- |
| Table `fixed` | 二选一：① 实现 sticky 固定列；② 在类型与文档中标注 `@deprecated` 并在 dev 环境 `console.warn` | 传 `fixed` 时要么生效，要么明确告警 |
| Tree `draggable` | 二选一：① 接入 HTML5 drag 事件 + `allowDrop` 回调；② 移除属性 | 同上 |

建议 Table 选 ①（见 3.3），Tree 选 ②（拖拽树成本高，短期移除更诚实）。

### 3.2 P1：L4 面板层（复杂度 M，v1.1 主线）

**DatePicker：接入已有面板 + 补齐视图**

```
目标结构：
DatePicker.ts
  ├─ 触发区：只读 input（展示格式化文本，不接受直接键入）
  └─ 弹出层：
       ├─ range ? 双 DatePickerPanel（左右并排，hover 预览区间）
       │        : 单 DatePickerPanel
       ├─ 顶部：<< < 2026年12月 > >>（年/月视图切换）
       ├─ 底部：今天 / 清空 / 确定（range 模式）
       └─ 定位：复用 position.ts（12 方位 + autoFlip）
```

要点：
- 保留 `DatePickerPanel` 现有 42 格算法，扩展 `view: 'day' | 'month' | 'year'`
- `disabledDate(date)` 已在面板实现，直接透传
- range 模式状态机：`start 选中 → hover 预览 → end 选中 → emit`
- 原生 input 降级为「无面板模式」：`<TsDatePicker :native="true" />`，保留给移动端

**TimePicker：三列滚动选择**

```
弹出层 = 3 列（时/分/秒），每列：
  div.ts-time-column（overflow: auto; scroll-snap-type: y mandatory）
    └─ item（scroll-snap-align: center），选中项高亮
键盘：↑↓ 调整选中列，←→ 切换列
```

若列数超过 60 项（秒级 + step=1 时为 60），可直接复用 `createFixedVirtual` 做列内虚拟化，避免引入新依赖。

**ColorPicker：HSV 色域**

```
面板 = 饱和度/明度二维区（div 渐变背景 + 可拖拽光标）
     + 色相滑条（0-360 渐变）
     + 透明度滑条（棋盘格背景 + alpha 渐变）
     + HEX / RGB / HSL 输入切换
     + 预定义色块（当前已有 40 色）
```

颜色换算全部走 [color.ts](file:///d:/project/trae/ui/ts-element/packages/utils/src/color.ts)（已支持 HEX/RGB/HSL/HSV 互转 + alpha），无需新增逻辑。

**Cascader / Mention**

- Cascader：补搜索（按节点 `label` 递归过滤，扁平化命中路径）、懒加载（`props.lazy` + `lazyLoad(node, resolve)`）
- Mention：面板改用 `computePosition` 定位，补 `ArrowUp/ArrowDown/Enter/Escape`

### 3.3 P2：L5 极端场景（复杂度 L，v1.2 主线）

**Table 固定列（优先做，收益最大）**

```
实现路径（不引入第三方）：
1. 容器 position: relative; overflow-x: auto
2. 固定列单元格 position: sticky; left|right: 累计偏移; z-index 分层
3. 表头 z-index > 固定列 z-index > 普通单元格
4. 固定列右侧加阴影：滚动时动态显隐（监听 scrollLeft）
5. 行高一致时无需 JS 同步；跨行合并时用 left 偏移累计
验收：1920/1440/窄屏三档，横滚时左固定勾选列 + 右固定操作列不位移
```

**Table 其余能力（按价值排序）**

| 能力 | 方案 | 优先级 |
| --- | --- | --- |
| 树形数据 | 扁平化 + `level` 缩进 + 展开状态 Map，复用 Tree 的半选逻辑 | 高 |
| 合并单元格 | `span-method({row, column, rowIndex, columnIndex})` 返回 `{rowspan, colspan}`，在 render 时跳过被合并格 | 中 |
| 行列虚拟 | 行复用 `createFixedVirtual`；列虚拟在列 > 30 时启用 | 中 |
| 列宽拖拽 | 表头分隔条 `mousedown` → 计算差值 → 写 `col.width` | 中 |
| 多级表头 | 列配置 `children` 递归渲染 `colspan` | 中 |
| 行拖拽 | `draggable` + `dragover` 插入指示线 | 低 |

**Upload 分片与重试**

```
1. File.slice(start, end) 按 chunkSize 切分
2. 并发 3 个分片 PUT，记录已成功分片索引
3. 全部分片完成后调用 merge 接口
4. 失败分片单独重试（指数退避，最多 3 次）
5. 支持自定义 http-request，便于接入公司内部网关
验收：500MB 文件在 4G 网络下可断点续传
```

**其余 L5 长尾**

| 组件 | 补齐项 | 复杂度 |
| --- | --- | --- |
| Slider | 垂直方向（旋转坐标映射）、键盘操作（`role="slider"` + `aria-valuenow`） | S |
| Carousel | 垂直、触摸（`touchstart/move/end` + 位移阈值）、无缝循环（首尾克隆 + 瞬移） | M |
| TreeV2 | 懒加载、过滤 | M |
| Transfer | 分页、拖拽排序 | M |
| Image | 懒加载（`IntersectionObserver`）、预览缩放旋转 | S |
| Scrollbar | 横向、`always` | S |

### 3.4 质量门禁（防止再次出现虚假能力）

1. **属性-实现一致性单测**：对每个声明的 Prop 生成用例，断言「传参后 DOM 或事件有预期变化」。当前覆盖率虽达 100%，但这类语义断言缺失，才让 `fixed` / `draggable` 漏过。
2. **文档深度标注**：组件页增加 `实现深度：L1~L5` 徽章，用户可预期能力边界
3. **CI 检查**：`scripts/check-dead-props.mjs` —— 扫描每个组件 `props` 定义，若某 prop 在 setup 中零引用则失败

---

## 4. 路线建议

| 版本 | 主题 | 内容 |
| --- | --- | --- |
| **v1.0.1** | 诚实修复 | 移除 Tree.draggable 或实现之；Table.fixed 加 dev 告警；补「属性-实现一致性」单测；文档加深度徽章 |
| **v1.1** | 面板层 | DatePicker 面板化（含范围）、TimePicker 三列、ColorPicker HSV、Cascader 搜索/懒加载、Mention 定位与键盘 |
| **v1.2** | 表格与树 | Table 固定列 / 树形 / 合并 / 列宽拖拽；TreeV2 懒加载与过滤 |
| **v1.3** | 上传与长尾 | Upload 分片重试；Carousel 触摸与垂直；Slider 垂直与键盘；Image 懒加载 |
| **v2.0** | 能力对齐 | Table 行列虚拟与多级表头；整体 L4 达到 EP 80% 行为等价 |

---

## 5. 结论

- 差距的**本质不是组件数量，而是「面板自绘」与「复杂表格」两条技术纵深**。这两块恰好也是 Element Plus 投入最大的地方。
- 当前最危险的不是缺功能，而是**两个死属性造成的静默失败**，应作为 v1.0.1 的第一优先级。
- 好消息是基础设施已就位：`position.ts`、`virtual.ts`、`date.ts`、`color.ts` 已覆盖面板化所需的全部底层能力，补齐 L4 不需要新增任何运行时依赖。
- 按 v1.0.1 → v1.1 → v1.2 顺序推进，可在不引入第三方库的前提下把 L4 拉齐到 EP 的 70%~80%，L5 拉齐到「常见中后台场景够用」的水平。

---

## 附录：审计证据索引

| 文件 | 关键行 | 说明 |
| --- | --- | --- |
| date-picker/DatePicker.ts | L114-L118、L229-L316 | 简化实现声明 + 原生 input 渲染 |
| date-picker-panel/DatePickerPanel.ts | L83-L113、L238-L271 | 42 格月历 + 固定 260px |
| time-picker/TimePicker.ts | L83-L87、L151-L220 | 原生 time input |
| color-picker/ColorPicker.ts | L182-L276 | 预设色板 + 原生取色 |
| color-picker-panel/ColorPickerPanel.ts | L89 | 原生 input[type=color] |
| cascader/Cascader.ts | L48、L52、L107、L256 | filterable 声明、checkStrictly、query、emitPath |
| mention/Mention.ts | L47 | 绝对定位面板 |
| select/Select.ts | L31、L71、L290 | 远程、标签折叠、ArrowDown |
| table/Table.ts | L9、L117-L183、L200-L231 | fixed 声明未实现、本地排序、单元格渲染 |
| table-v2/TableV2.ts | L120-L127、L194-L220、L251 | 真虚拟、固定列偏移、sticky 表头 |
| tree/Tree.ts | L88、L234-L252 | draggable 死属性、半选计算 |
| tree-v2/TreeV2.ts | L165、L182-L184 | 扁平化 + 虚拟 |
| select-v2/SelectV2.ts | L80-L88 | 真虚拟 |
| upload/Upload.ts | L81-L134、L260-L264 | 单文件 XHR、拖拽区 |
| carousel/Carousel.ts | L26、L142 | loop |
| slider/Slider.ts | L34、L49、L222-L246 | range、marks、标记渲染 |
| pagination/Pagination.ts | L86、L204 | 省略号折叠、sizes |
| transfer/Transfer.ts | L26、L38 | 过滤、targetOrder |