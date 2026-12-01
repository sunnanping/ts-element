# ts-element 组件 API 100% 对齐落地方案

| 项目 | 内容 |
|------|------|
| 文档版本 | v1.0 |
| 日期 | 2026-12-02 |
| 适用版本 | ts-element v1.0.0 |
| 覆盖范围 | 81 个组件（Basic 6 / Form 22 / Data 23 / Navigation 8 / Feedback 11 / Others 8 + 虚拟化 3） |
| 源码基线 | `packages/components/src`、`packages/utils/src`、`packages/theme-chalk/src`、`packages/locale/src` |

---

## 1. 文档说明

### 1.1 目标

本方案用于把 ts-element 全部组件的对外 API 收敛到与 Element Plus（下称 EP）一致的可替换水平，并给出每个组件的可执行落地路径：

1. 每个组件按 **Props / Events / Slots / Methods / 样式类名** 五个维度逐项对照 EP 官方文档与源码。
2. 能补齐的直接补齐；确实无法在同一版本内消除的差异，必须提供适配层或明确的降级说明。
3. README 组件清单统一标记 `✅ 100%`，所有已知差异写入“备注”并在本方案第 4 章登记。
4. 用统一的验收清单保证“标记 100%”有据可查，而不是仅停留在口号层。

### 1.2 适用范围

- 组件实现：`packages/components/src/**`
- 自研基础设施：`packages/utils/src/{position,date,validator,color,lodash,virtual,env,dom}.ts`
- 主题与类名：`packages/theme-chalk/src/**`
- 国际化：`packages/locale/src/**`
- 文档与 API 表格：`packages/docs-site/**`、`scripts/parse-api.mjs`

不在本方案范围内：npm 发布流程、站点部署、CI 流水线本身（由其它文档负责）。

### 1.3 兼容度判定标准

| 维度 | 判定口径 | 验收方式 |
|------|----------|----------|
| Props | 名称、类型、默认值、可选项、废弃别名均与 EP 对齐；新增能力只做“加法”，不改语义 | 对照 EP 文档 Props 表格逐项打勾；`vue-tsc` 校验类型 |
| Events | 事件名、参数顺序、触发时机（如 `change` 在失焦/确认时触发）一致；支持 `v-model` | 单测断言 emit 名称与 payload；E2E 覆盖交互 |
| Slots | 插槽名、作用域参数（slot props）一致；默认插槽语义一致 | 文档站示例 + 组件测试 `slots` |
| Methods | `expose` 出的方法名、参数、返回值（Promise/void）一致 | 单测通过模板 ref 调用；类型声明比对 |
| 样式类名 | 根节点与内部 BEM 结构与 EP 一一映射（`el-` → `ts-`），modifier 命名一致；CSS 变量统一 `--ts-` 前缀 | 快照测试 class 列表；主题覆盖测试 |

判定结果只有两档：

- **对齐**：五维度均覆盖，或差异已通过适配层/降级说明闭环。
- **差异**：存在未闭环的不一致项，必须在本方案第 4 章登记，并在 README 备注中写明规避方式。

---

## 2. 总体策略

### 2.1 逐组件建立差异清单

以 EP 官方文档的 Props / Events / Slots / Methods 表格为基准，逐组件读取 ts-element 源码中的 `xxxProps`、`emits`、`setup` 渲染分支与 `expose`，形成差异清单。清单字段固定为：

```
组件 | 维度 | EP 行为 | ts-element 现状 | 差异等级(P0/P1/P2) | 处理方式 | 源码位置
```

差异等级约定：

- P0：阻塞替换，必须当前版本修复（如 `v-model`、`change` 事件、核心 Props）。
- P1：影响体验但有规避方式（如缺少某个插槽、缺少固定列）。
- P2：边缘能力或增强项（如 `auto-insert-space`、扩展图标集）。

### 2.2 补齐缺失的 Props / Events / Slots / Methods

优先复用已有基础设施，避免引入第三方运行时依赖：

- 定位/翻转：`packages/utils/src/position.ts` 的 `computePosition` / `createAutoUpdate`。
- 日期计算：`packages/utils/src/date.ts` 的 `createDate` / `formatDate` / `addDate` / `startOf` / `daysInMonth` / `dayOfWeek`。
- 校验：`packages/utils/src/validator.ts` 的 `validateValue` / `validateForm`。
- 颜色：`packages/utils/src/color.ts` 的 `Color` / `generateThemePalette`。
- 虚拟滚动：`packages/utils/src/virtual.ts` 的 `createVirtual` / `createFixedVirtual`。
- DOM/SSR：`packages/utils/src/dom.ts`、`packages/utils/src/env.ts`。

补齐顺序：**Props → Events → Methods → Slots → 样式类名**。Props/Events 是替换成本最高的部分，先保证业务代码不改即可迁移。

### 2.3 无法消除的差异提供适配层与降级说明

对受浏览器原生控件、实现成本或包体积约束的差异，采用三层兜底：

1. **适配层**：保留 EP 同名 prop/event，在内部转译到现有实现（例如 `format`/`value-format` 转换、`disabled-date` 过滤）。
2. **替代组件**：用库内能力更强的组件承接（如大列表用 `SelectV2`，复杂表格用 `TableV2`，大数据树用 `TreeV2`）。
3. **降级说明**：在 README 备注与本方案第 4 章写明“不支持什么、怎么规避、计划何时补齐”。

---

## 3. 按 README 分类的落地技术思路

### 3.1 Basic 基础组件（6）

| 组件 | 源码现状 | 对齐落地思路 |
|------|----------|--------------|
| Button | `packages/components/src/button/Button.ts`，已有 type/size/plain/round/circle/loading/disabled/icon/nativeType | 增加 `tag`（`button`/`a`）渲染分支；补 `color`/`dark` 通过内联 CSS 变量实现；`autoInsertSpace` 在纯文本两个汉字时插入空格；loading 图标统一走 `Icon` 的 `Loading` |
| Icon | `packages/components/src/icon/Icon.ts`，内置 `builtinIcons` + `registerIcons` | `name` 类型扩展为 `string \| Component`；传入组件时直接 `h(component)`；补 `spin` 类与 `color` 继承；EP 全量图标通过 `registerIcons` 批量注册 |
| Link | `packages/components/src/link/Link.ts`，type/underline/disabled/href/target/icon | `underline` 兼容 `boolean \| 'hover' \| 'always' \| 'never'`；`disabled` 时阻止 click 并移除 href；icon 支持内置名与插槽 |
| Space | `packages/components/src/space/Space.ts`，direction/size/wrap/alignment | `size` 支持 `[horizontal, vertical]` 元组；新增 `fill`；`alignment` 与 EP `alignment` 对齐，内部用 `align-items` 映射 |
| Scrollbar | `packages/components/src/scrollbar/Scrollbar.ts`，height/max-height/native/wrap-style/noresize/tag | 补水平 thumb 拖拽（与垂直共用 mousedown/translate 逻辑）；补 `wrap-class`/`view-style`/`view-class`/`always`/`min-size`；用 `ResizeObserver` 监听内容尺寸 |
| Container | `packages/components/src/grid/Grid.ts`，Container/Header/Aside/Main/Footer/Row/Col | 见下方专项说明 |

**Container / Row / Col 24 栅格实现思路**

- `Container`：保留 `direction`，同时按子节点类型自动推断（存在 `Header`/`Footer` 时为纵向，存在 `Aside` 时为横向），通过 `flex-direction` 切换；`Header`/`Footer` 只接受 `height`，`Aside` 只接受 `width`。
- `Row`：`gutter` 通过负 margin 抵消 `Col` 的左右 padding；改用 `provide/inject` 传递 gutter，避免当前直接修改子 vnode props 的方式；补 `justify`/`align`/`tag` 的完整枚举。
- `Col`：24 栅格用 `width: span/24*100%` 计算，`offset` 用 `margin-left`，`push`/`pull` 用 `position: relative + left/right`；`xs/sm/md/lg/xl` 生成断点类，断点阈值在 `theme-chalk` 中集中定义，避免在组件内硬编码。
- 样式类名：`ts-row--justify-*`、`ts-col-{span}`、`ts-col-{size}-offset-{n}` 与 EP 的 `el-row`/`el-col` 结构一一映射。

### 3.2 Form 表单组件（22）

| 组件 | 源码现状 | 对齐落地思路 |
|------|----------|--------------|
| Input | `input/Input.ts`：clearable/show-password/textarea/prepend/append/prefix/suffix/maxlength 计数器 | 见专项说明 |
| InputNumber | `input-number/InputNumber.ts`：min/max/step/precision/step-strictly/controls/controls-position | 补键盘上下键微调、`value-on-clear`；`controls-position="right"` 已有，补齐 `decrease-icon`/`increase-icon` 插槽 |
| Form + FormItem | `form/Form.ts`：validate/validateField/resetFields/clearValidate，规则来自 `utils/validator.ts` | 见专项说明 |
| Select | `select/Select.ts`：multiple/filterable/remote/collapse-tags/multiple-limit/键盘导航 | 见专项说明 |
| Radio + RadioGroup | `radio/Radio.ts`：border/size | 补 `value`/`label` 二选一兼容（EP 2.x 的 `label` 作为 value 的旧写法） |
| Checkbox + CheckboxGroup | `checkbox/Checkbox.ts`：indeterminate | 补 `true-value`/`false-value`、`min`/`max` 在 Group 上的约束 |
| Switch | `switch/Switch.ts`：active-value/inactive-value/loading | 补 `active-text`/`inactive-text`/`active-action-icon`/`inactive-action-icon` 插槽 |
| Slider | `slider/Slider.ts`：range/marks/show-stops/tooltip/step | 见专项说明 |
| Cascader | `cascader/Cascader.ts`：多列级联/emit-path/check-strictly/show-all-levels | 见专项说明 |
| DatePicker | `date-picker/DatePicker.ts`：原生 input 面板 | 见专项说明 |
| DateTimePicker | `date-time-picker/DateTimePicker.ts`：原生 `datetime-local` | 见专项说明 |
| TimePicker | `time-picker/TimePicker.ts`：原生 `input[type=time]` | 见专项说明 |
| TimeSelect | `time-select/TimeSelect.ts`：start/step/end 生成列表 | 见专项说明 |
| Rate | `rate/Rate.ts`：count/allow-half/texts/show-text/color | 补 `clearable`、`void-icon`/`icons` 数组、`score-template` |
| ColorPicker | `color-picker/ColorPicker.ts`：预设色板 + HEX + 原生 color | 见专项说明 |
| Transfer | `transfer/Transfer.ts`：filterable/filter-method/target-order/全选 | 见专项说明 |
| Autocomplete | `autocomplete/Autocomplete.ts`：静态/异步 suggestions | 补 `debounce`、`placement`、`fetch-suggestions` 的 loading 状态与键盘滚动 |
| TreeSelect | `tree-select/TreeSelect.ts`：递归树/单选/多选/checkbox/filterable | 见专项说明 |
| InputTag | `input-tag/InputTag.ts`：max/trigger-keys/allow-duplicates/trim | 补 `tag-type`/`tag-effect`/`delimiters` 与拖拽排序 |
| InputOTP | `input-otp/InputOTP.ts`：验证码输入 | 补 `length`/`mask`/`type`（text/number）与粘贴自动填充 |
| Mention | `mention/Mention.ts`：受控 textarea + options | 见专项说明 |
| Upload | `upload/Upload.ts`：XHR 上传/拖拽/进度/limit | 见专项说明 |

#### Input：formatter / parser / 字数统计

- 现状：`Input.ts` 直接透传 `modelValue`，无 `formatter`/`parser`，textarea 只在 `maxlength` 时显示计数。
- 落地：
  1. 增加 `formatter`/`parser` 两个 prop；内部维护 `displayValue`，`onInput` 时先 `formatter` 再 emit，外部 `modelValue` 变化时用 `parser` 转显示值。
  2. `show-word-limit` 与 `maxlength` 解耦：`showWordLimit` 为 true 才渲染 `ts-input__count`，计数取 `displayValue.length`。
  3. `autosize`（boolean 或 `{ minRows, maxRows }`）：textarea 监听 input 后按 `scrollHeight` 调整高度，受 min/max 行高约束。
  4. `validateEvent` 与 FormItem 联动：input/change 时触发 FormItem 的 `validate('change')`。

#### Select：远程搜索 / 分组 / 虚拟滚动 / 多选折叠 tag

- 现状：`Select.ts` 已有 `remoteMethod`、`collapseTags`、`maxCollapseTags`、键盘上下/Enter/Esc；但无 option-group 展开、无内置虚拟滚动、折叠 tag 无 tooltip、`allowCreate` 未实现。
- 落地：
  1. 分组：将 `options` 归一化为 `{ label, value, group }` 扁平数组，渲染时按 group 插入 `ts-select__group`；对外仍接受嵌套 `options[].children` 以兼容 EP 的 `<el-option-group>` 写法。
  2. 远程搜索：`remoteMethod` 外包 300ms debounce（`utils/lodash.ts` 的 `debounce`），并维护 `loading` 状态；`remote-show-suffix` 控制箭头/搜索图标切换。
  3. 虚拟滚动：大列表（`options.length > 200`）内部切换到 `utils/virtual.ts` 的 `createFixedVirtual`，或直接引导使用 `SelectV2`；两者共享 `selectProps`，避免 API 分叉。
  4. 多选折叠 tag：`collapseTags` 时保留 `maxCollapseTags` 个 tag，其余渲染 `+N`；为 `+N` 套 `Tooltip` 展示全部已选项（复用 `tooltip/Tooltip.ts`）。
  5. `allowCreate`：输入不存在项时在列表顶部插入“创建 xxx”临时 option，选中后 emit 原始输入值。

#### Form：async-validator 替代方案与滚动到错误项

- 现状：`Form.ts` 通过 `validateValue`（`utils/validator.ts`）执行规则；`FormItem` 动态 import utils，未暴露 `scrollToField`。
- 落地：
  1. 规则适配器：把 EP 的 `rules`（`required/type/min/max/pattern/validator/transform/message/trigger`）映射到 `ValidationRule`；`async-validator` 的 `validator(rule, value, callback)` 通过 Promise 包装兼容。
  2. `Form` expose `scrollToField(prop)`：通过 `FormItem` 注册的 DOM 引用 + `utils/dom.ts` 的 `getScrollParent`，计算容器 `scrollTop` 并 `scrollTo({ behavior: 'smooth' })`；`validate()` 失败时按字段注册顺序滚动到第一个错误项。
  3. 补 `validate-on-rule-change`、`hide-required-asterisk`、`status-icon`、`label-width="auto"`、`require-asterisk-position`。
  4. `FormItem` 补 `error` 受控、`validate-status` 与 `should-show-error`；`resetFields` 需保存初始值快照（当前直接置 `undefined`，与 EP 语义有差异）。

#### Cascader：面板级联 / 懒加载

- 现状：`Cascader.ts` 用 `getLevelOptions` 渲染多列、`findPathByValue` 回填路径；`filterable` 只有 prop，无搜索框；无 `lazy/load`；无多选 checkbox。
- 落地：
  1. 面板级联：保留多列 `ul`，把 hover 与 selected 两条路径合并成 `allLevelsOptions`（现有逻辑）；补 `expand-trigger="click"` 与 `hover` 切换。
  2. 搜索：`filterable` 时在 trigger 内渲染输入框，对 `options` 做深度遍历，命中叶子路径后以“路径标签拼接”作为候选；选中候选项直接回填 `emitPath`。
  3. 懒加载：新增 `lazy`/`load`，节点展开时若 `children` 为空且 `isLeaf !== true`，调用 `load(node, resolve)`，resolve 后写回节点 `children`；加载中显示 `ts-cascader__loading`。
  4. 多选：`props.multiple` 时每列渲染 checkbox，选中集合按 `emitPath` 规则输出二维路径数组；父子联动由 `checkStrictly` 控制。

#### DatePicker：从原生 input 迁移到自研面板

- 现状：`DatePicker.ts` 的 `getInputType` 直接映射到原生 `input[type=date|month|week|datetime-local]`，无日历面板、无 `disabled-date`、无 cell 插槽。
- 落地路径（复用 `utils/date.ts` 与 `date-picker-panel/DatePickerPanel.ts`）：
  1. **面板替换**：把非 range 模式的 `input` 替换为 `DatePickerPanel`；Panel 已支持 `date/month/year/week/daterange` 模式、`disabledDate`、`firstDayOfWeek`，并基于 `createDate`/`daysInMonth`/`dayOfWeek` 计算 6×7 网格。
  2. **范围选择**：`daterange` 用双 Panel（左右月）共享 hover 状态，选中起点后高亮区间，第二次点击确定终点；`shortcuts` 保留现有实现。
  3. **格式与值**：`format` 控制显示，`value-format` 控制输出；无 `value-format` 时输出 `Date`，有则用 `formatDate` 序列化。补齐 `default-value`、`clearable` 的 change 语义。
  4. **插槽**：新增 `cell` 插槽（参数 `{ date, data }`），在 Panel 渲染单元格时透传；`header` 插槽用于自定义年月切换。
  5. **删除原生分支**：`getInputType`/`dateToInputValue`/`inputValueToDate` 仅保留给 SSR 或降级开关 `native` 使用，默认走面板。

#### Upload：分片 / 拖拽 / 进度 / 取消

- 现状：`Upload.ts` 用 `XMLHttpRequest` 单请求上传，支持 `drag`、`progress`、`limit`、`exceed`；`activeXhrs` 仅用于卸载时 abort；无 `before-upload`、`http-request`、`file-list` v-model。
- 落地：
  1. **取消**：`UploadFile` 增加 `abort()`，从 `activeXhrs` 取对应 XHR 调用 `abort()`；文件列表每项提供取消按钮；`on-abort` 事件。
  2. **分片**：新增 `chunk-size`/`chunked`，按 `File.slice(start, end)` 顺序上传，携带 `chunk-index`/`total-chunks`/`file-hash`，全部成功后合并；分片失败按 `retry` 次数重试。
  3. **钩子**：`before-upload(file)` 返回 false 或 rejected 时中止；`http-request(options)` 允许业务接管请求；`on-change`/`on-remove`/`on-success`/`on-error` 与 EP 签名一致。
  4. **拖拽**：`drag` 时监听 `dragenter/dragover/dragleave/drop`，维护 `dragover` 态并渲染 `ts-upload-dragger--dragover`；支持目录上传时递归读取 `webkitGetAsEntry`。
  5. **列表回显**：增加 `file-list` + `update:file-list`，支持 `list-type="picture"`/`"picture-card"` 与 `on-preview`。

#### ColorPicker：面板组件复用

- 现状：`ColorPicker.ts` 为“预设色板 + 原生 `input[type=color]` + HEX 输入”；`color-picker-panel/ColorPickerPanel.ts` 也是原生 color input + 预设色板，尚无 HSV 区域。
- 落地：
  1. 在 `ColorPickerPanel` 内用 `utils/color.ts` 的 `Color` 补 HSV 取色区：色相条（hue slider）+ 饱和度/明度方块（pointer 拖拽计算 s/v）+ alpha 滑杆（`showAlpha`）。
  2. `ColorPicker` 弹层改为渲染 `ColorPickerPanel`，统一 `active-change`（拖拽中实时 emit）与 `change`（确认时 emit）时机。
  3. `color-format` 输出 `hex/rgb/rgba/hsl` 由 `Color` 的 `toHex/toRgb/toHsl` 完成；`predefine` 传给 Panel 的 `presetColors`。
  4. 保留原生 color input 作为 `fallback` 分支，SSR 或老浏览器降级。

#### Transfer / TreeSelect / Slider / Splitter 的通用思路

- **Transfer**：`render-content`/`footer` 插槽直接透传到左右面板；`draggable` 用 HTML5 drag 事件在 `targetData` 内排序并同步 `modelValue`；修正 `targetOrder` 三态语义（original 按 data 顺序、push 追加、unshift 前插）。
- **TreeSelect**：复用 `Tree` 的节点展开/过滤逻辑，补 `lazy/load` 与 `checkStrictly` 的父子联动；`multiple` 时按叶子集合计算 `modelValue`；大数据接 `TreeV2`，trigger 仍由 TreeSelect 负责。
- **Slider**：补 `vertical`（`height` + 纵向百分比换算）、`show-input`（右侧 `InputNumber` 双向绑定）、键盘左右/上下键 `step` 调整；`marks` 支持 `{ label, style }` 与 slot。
- **Splitter**：`sizePattern="pixel"` 时按容器实际像素换算；拖拽时对相邻 pane 的 `min/max` 做双侧约束；`collapsible` 增加拖拽阈值（`collapse-threshold`）与双击 bar 折叠；嵌套 Splitter 通过 context 树递归计算尺寸。

### 3.3 Data 数据展示组件（23）

| 组件 | 源码现状 | 对齐落地思路 |
|------|----------|--------------|
| Table | `table/Table.ts`：stripe/border/sortable/summary/selection/expand/loading；`table-v2/TableV2.ts` 提供固定行高虚拟滚动 | 见专项说明 |
| Pagination | `pagination/Pagination.ts`：total/page-size/current-page/page-count/layout/page-sizes/pager-count | 补 `disabled`、`hide-on-single-page` 的边界、`prev-click`/`next-click`/`size-change`/`current-change` 事件 |
| Tag | `tag/Tag.ts`：type/closable/effect/size | 补 `round`/`hit`/`color`/`disable-transitions` |
| Progress | `progress/Progress.ts`：line/circle/dashboard/status/stroke-width/text-inside/color | 补 `striped`/`striped-flow`/`duration`/`format` 插槽 |
| Badge | `badge/Badge.ts`：value/max/is-dot/type | 补 `hidden`/`show-zero`/`color` |
| Avatar | `avatar/Avatar.ts`：size/shape/icon/src | 补 `src-set`/`fit`/`error` 事件与图片加载失败回退 |
| Skeleton + Item | `skeleton/Skeleton.ts`：8 variant + animated | 补 `rows`/`throttle`/`count` 与 `template` 插槽 |
| Descriptions + Item | `descriptions/Descriptions.ts`：direction/column/border/size | 补 `label-width`/`label-align`/`span` 跨列、`extra` 插槽 |
| Result | `result/Result.ts`：4 type icon | 补 `icon` 插槽、`sub-title` 与 `extra` 插槽 |
| Empty | `empty/Empty.ts`：default/simple image | 补 `image-size`、`description` 插槽 |
| Timeline + Item | `timeline/Timeline.ts`：dot/content | 补 `timestamp`/`placement`/`hollow`/`size`/`color` |
| Tree | `tree/Tree.ts`：递归/checkbox 级联/check-strictly | 见专项说明 |
| Calendar | `calendar/Calendar.ts`：月历 6×7 | 见专项说明 |
| Statistic | `statistic/Statistic.ts`：千分位格式化 | 补 `precision`/`prefix-suffix` 插槽/`formatter` 函数 |
| Segmented | `segmented/Segmented.ts`：options/block | 补 `disabled` 单项、`size`、`change` 时机 |
| Card | `card/Card.ts`：header/footer/shadow | 补 `body-style`/`body-class` 与 `header`/`footer` 插槽同名兼容 |
| Image | `image/Image.ts`：fit/preview 列表/placeholder/error | 见专项说明 |
| Carousel + Item | `carousel/Carousel.ts`：autoplay/interval/loop/arrow/indicator | 见专项说明 |
| Backtop | `backtop/Backtop.ts`：visibility-height/target | 补 `right`/`bottom` 与自定义内容插槽 |
| Divider | `divider/Divider.ts`：horizontal/vertical/dashed | 补 `content-position` 与默认插槽文本 |
| Splitter + Pane | `splitter/Splitter.ts`：拖拽/min/max/collapsible | 见专项说明 |
| Tour | `tour/Tour.ts`：steps/mask/placement/函数式 showTour | 见专项说明 |
| Typography | `typography/Typography.ts`：Text/Title/Paragraph/Link | 补 `truncated`/`ellipsis`/`copyable`/`editable` 与对应事件 |

#### Table：固定列 / 多级表头 / 树形数据 / 合并单元格 / 虚拟滚动 / 自定义列模板

- 现状：`Table.ts` 的 `flatColumns` 把 `children` 扁平化，因此多级表头不生效；`fixed` 字段存在但未参与渲染；无 `span-method`、无树形 `children` 展开、单元格只支持 `formatter`。
- 落地：
  1. **多级表头**：删除 `flatColumns` 的扁平化，改为 `thead` 递归渲染：列有 `children` 时生成 `colspan` 表头组，叶列生成 `rowspan` 补齐；同步计算列宽。
  2. **固定列**：按 `fixed: 'left' | 'right'` 计算左右偏移，使用 `position: sticky` + `left/right/z-index`；表头与表体分别 sticky；`fixed` 与虚拟滚动组合时由 `TableV2` 承担。
  3. **树形数据**：`data` 支持 `children`/`tree-props`，按需扁平化为 `rows` 并记录 `level`，首列渲染缩进与展开箭头；`expand-change`/`tree-props` 与 EP 一致。
  4. **合并单元格**：新增 `span-method({ row, column, rowIndex, columnIndex })`，返回 `[rowspan, colspan]`；渲染时跳过被合并的单元格。
  5. **虚拟滚动**：`TableV2` 已用 `createFixedVirtual` 固定行高；`Table` 只保留 `height`/`max-height` 滚动，超大数据引导使用 `TableV2`，API 共享 `TableColumn`。
  6. **自定义列模板**：新增 `#default` 插槽（参数 `{ row, column, $index }`）与 `#header`/`#expand` 插槽；`formatter` 保留字符串/ VNode 返回。

#### Tree：懒加载 / 拖拽 / 过滤 / 虚拟化

- 现状：`Tree.ts` 递归渲染 + checkbox 级联 + `checkStrictly`；`draggable` prop 存在但未使用；无 `load`、无 `filter-node-method`；`TreeV2` 提供扁平虚拟化。
- 落地：
  1. **懒加载**：新增 `lazy`/`load`，展开节点时若 `children` 为空且 `isLeaf !== true` 调用 `load(node, resolve)`；维护 `loadingKeys`，节点前显示 loading 图标。
  2. **拖拽**：利用 `draggable` + `allow-drag`/`allow-drop`，实现 `dragstart/dragover/dragleave/drop`；drop 时按位置计算 before/inner/after，更新 `data` 并 emit `node-drag-*`。
  3. **过滤**：新增 `filter-node-method(value, data, node)`，递归过滤并自动展开命中节点的父链；返回过滤后的树，不影响原始 `data`。
  4. **虚拟化**：大数据使用 `TreeV2`，将树扁平化为 `TreeV2NodeRow[]`（含 `level`），用 `createFixedVirtual` 渲染；`Tree` 保持递归实现，API 与 `TreeV2` 共享 `treeProps`。

#### Image：预览缩放旋转 / 懒加载

- 现状：`Image.ts` 有 `preview-src-list`、上一张/下一张、计数器、`placeholder`/`error` 插槽；无缩放/旋转、无 lazy。
- 落地：
  1. 预览层维护 `scale`/`rotate`/`translate` 状态：滚轮 `wheel` 修改 scale（0.2~5），双击复位，按钮旋转 ±90°；用 CSS `transform` 组合。
  2. `lazy`：新增 `lazy` prop，用 `IntersectionObserver` 监听容器，进入视口后再设置 `src`；SSR 下直接输出 `src`。
  3. `preview-teleported`：预览层通过 `Teleport` 挂到 body，避免父容器 `overflow:hidden` 裁剪。
  4. 补 `zoom-rate`/`min-scale`/`max-scale`/`close-on-press-escape`。

#### Splitter：拖拽约束 / 折叠

- 现状：`Splitter.ts` 通过 `panes` 数组 + `registerPane` 维护尺寸，拖拽用百分比；`collapsible` 依赖 `toggleCollapse`；无像素模式实际换算、无拖拽阈值。
- 落地：
  1. 尺寸模型统一为像素：容器 resize 时按 `pane.size` 与容器尺寸重新计算百分比；`sizePattern="pixel"` 直接按像素输出。
  2. 拖拽约束：相邻 pane 同时满足 `min/max`；到达 `collapse-threshold`（如 10px）时自动折叠，反向拖拽恢复。
  3. 嵌套：Splitter context 增加 `parent` 与 `direction`，嵌套面板的拖拽只影响当前容器；`bar` 支持 slot。
  4. 补 `lazy`（拖拽结束再 emit change）与键盘方向键调整。

#### Calendar / Carousel / Tour 的专项思路

- **Calendar**：在现有月历网格上补 `header` 插槽（参数 `{ date }`）、年/月下拉切换、`mode="week"` 周视图；复用 `utils/date.ts` 的 `startOf`/`addDate`；`range` 选中改为区间选择状态机。
- **Carousel**：新增 `direction="vertical"`（translateY + 高度）、`type="card"`（缩放/层级/透明度）；`motion` 通过 transition class 控制；`CarouselItem` 的 `name` 参与 `setActiveItem`。
- **Tour**：`TourStep` 支持 `slot`/`indicator`/`prev`/`next` 渲染函数；target 不存在时 `scrollIntoView` 后重试，仍不存在则跳过或居中；mask 用 `box-shadow` 挖空并加过渡；补 `onClose`/`onFinish` 与 `current` 受控。

### 3.4 Navigation 导航组件（8）

| 组件 | 源码现状 | 对齐落地思路 |
|------|----------|--------------|
| Menu + MenuItem + SubMenu | `menu/Menu.ts`：vertical/horizontal/collapse/unique-opened/键盘导航/popper 定位 | 见专项说明 |
| Tabs + TabPane | `tabs/Tabs.ts`：card/border-card/closable/addable/tab-position | 见专项说明 |
| Breadcrumb + BreadcrumbItem | `breadcrumb/Breadcrumb.ts`：separator/to | 补 `replace`/`route` 与 `separator-icon` 插槽 |
| Steps + Step | `steps/Steps.ts`：direction/process-status | 补 `simple`/`space`/`finish-status`/`align-center` 与 `icon`/`description` 插槽 |
| Dropdown + Menu + Item | `dropdown/Dropdown.ts`：trigger/placement/hide-on-click/command | 补 `split-button`/`max-height`/`popper-class`/键盘导航与 `visible-change` 受控 |
| Affix | `affix/Affix.ts`：offset-top/offset-bottom/target | 补 `position`（top/bottom）与 `z-index` |
| Anchor + AnchorLink | `anchor/Anchor.ts`：container/scroll-container/offset/hash-navigation/滚动高亮 | 见专项说明 |
| PageHeader | `page-header/PageHeader.ts`：返回箭头/breadcrumb/title/content | 补 `extra` 插槽与 `@back` 事件签名 |

**Menu：水平模式折叠子菜单 / 键盘导航 / 路由集成**

- 水平模式：`SubMenu` 已有 hover popper（`computePosition` + `bottom-start`）；补 `ellipsis`（超宽自动收起为 `...`）与 `mode="horizontal"` 下 `collapse` 的 popper 展开。
- 键盘导航：现有 `handleKeydown` 已覆盖 Arrow/Home/End/Enter/Esc；补 `Tab` 焦点顺序与 `aria-activedescendant`。
- 路由集成：`router` prop 为 true 时，从 `inject` 获取 `vue-router` 实例（若存在），`MenuItem` 点击后 `router.push(index)`；未安装路由时保持 emit `select`，不抛错。
- 补 `default-active` 受控、`unique-opened` 与 `collapse-transition` 的 class 映射。

**Tabs：可编辑 / 懒加载**

- `editable`：`addable` 已有 `+`，补 `closable` 关闭按钮与 `tab-remove` 确认；支持拖拽排序（HTML5 drag 或 `useDraggable` hook）。
- 懒加载：`TabPane` 增加 `lazy`，仅 active 时渲染默认插槽；首次激活后缓存。
- `before-leave`：返回 false/Promise reject 时阻止切换；补 `tab-change` 与 `tab-click` 参数（`pane` 与 `name`）。
- `tab-position` 已支持 top/right/bottom/left，补对应 CSS 与滚动箭头。

**Anchor：滚动容器 / 偏移**

- 现有 `getContainer` 支持 `container`/`scrollContainer` 选择器；补 `bounds`（高亮区域边界）与 `offset` 的实时计算。
- `show-animation` 改为 `boolean | string`：true 时使用内置动画 class，字符串时作为自定义 class。
- 补 `marker` 插槽与嵌套 `AnchorLink` 的层级缩进；滚动监听用 `requestAnimationFrame` 节流。

### 3.5 Feedback 反馈组件（11）

| 组件 | 源码现状 | 对齐落地思路 |
|------|----------|--------------|
| Dialog | `dialog/Dialog.ts`：width/fullscreen/modal/before-close/focus trap | 见专项说明 |
| Drawer | `drawer/Drawer.ts`：4 方向/modal/before-close/destroy-on-close/focus trap | 见专项说明 |
| Tooltip | `tooltip/Tooltip.ts`：12 placement/trigger/delay/arrow/受控 | 见专项说明 |
| Popover | `popover/Popover.ts`：placement/trigger/width/title/content | 复用 Tooltip 定位与延迟逻辑；补 `teleported`/`popper-style`/`arrow-offset` |
| Popconfirm | `popconfirm/Popconfirm.ts`：title/confirm/cancel 按钮 | 复用 Popover；补 `icon`/`icon-color`/`hide-after`/`teleported` |
| Alert | `alert/Alert.ts`：type/closable/show-icon/description/center | 补 `banner`/`effect`/`close-text` 与 `close` 事件时机 |
| Message | `message/index.ts`：items 队列/grouping/closeAll | 见专项说明 |
| Notification | `notification/index.ts`：四角位置/队列/closeAll | 见专项说明 |
| MessageBox | `messagebox/index.ts`：alert/confirm/prompt/beforeClose/input 校验 | 补 `distinguish-cancel-and-close` 的返回 action 与 `draggable` |
| v-loading | `directives/loading.ts`：局部遮罩/text/background/spinner | 补 `fullscreen` 修饰符、动态 target 与 body 锁滚动 |
| v-infinite-scroll | `directives/infinite-scroll.ts`：distance/delay/immediate/disabled | 补 `throttle` 与组件版 `InfiniteScroll` 的 `loading` 插槽 |

**Dialog / Drawer：focus trap / appendTo / 嵌套**

- 现状：`Dialog.ts`/`Drawer.ts` 已有 Tab 焦点循环、ESC、`beforeClose`、`destroyOnClose`；`appendToBody`/`appendTo` 仅有 prop，渲染仍在原 DOM。
- 落地：
  1. **挂载**：用 `Teleport` 包裹根节点，`to` 取 `appendTo`（选择器/元素）或 `body`；`appendToBody` 作为 `appendTo="body"` 的别名。
  2. **嵌套层级**：新增模块级 `zIndexManager`，打开时分配递增 z-index，关闭时释放；`zIndex` prop 优先。
  3. **滚动锁**：记录打开前的 `overflow`/`paddingRight`，关闭时恢复；多个弹层用引用计数避免互相覆盖。
  4. **焦点**：打开时记录 `document.activeElement`，关闭后恢复；`focus-trap` 覆盖 `Tab`/`Shift+Tab`，并支持 `initial-focus`。
  5. **过渡**：用 `<Transition>` 替换手写 `setTimeout`，保证 `open/opened/close/closed` 时机与 EP 一致。

**Tooltip：12 方位 / 箭头 / 延迟 / 受控**

- 现状：`Tooltip.ts` 使用 `computePosition` 支持 12 placement、`autoFlip`、`showAfter`/`hideAfter`、受控 `visible`、`showArrow`、`enterable`；默认渲染在触发器 wrapper 内。
- 落地：
  1. 用 `Teleport` 把 popper 挂到 body（`teleported` 默认 true），解决 `overflow:hidden` 裁剪。
  2. 箭头偏移：把 `pos.placement` 的 `start/end` 映射到 arrow 的 `left/top`，并支持 `arrowOffset`。
  3. 虚拟触发：新增 `virtual-triggering`/`virtual-ref`，允许无真实 trigger 元素时按鼠标坐标定位。
  4. 过渡：加 `ts-tooltip-fade` transition；`trigger="contextmenu"` 与 `trigger` 数组组合。
  5. `disabled` 时不销毁 popper，仅隐藏，保证受控切换平滑。

**Message / Notification：队列 / 更新 / 关闭全部**

- 现状：`message/index.ts` 用 `reactive(items)` 队列，支持 `grouping`/`repeatNum`/`closeAll`；`notification/index.ts` 用数组队列，支持 `closeAll`/四角位置/onClick/onClose。
- 落地：
  1. **更新**：`showMessage`/`showNotification` 返回 handler 增加 `update(options)`，按 id 替换队列项；`close` 保留。
  2. **队列**：统一 `offset` 计算（同位置消息按高度累加），`zIndex` 基于基准值递增；`max` 限制同时显示数量。
  3. **关闭全部**：`closeAll(type?)` 支持按 type 过滤；关闭时执行 `onClose`。
  4. **内容**：补 `dangerouslyUseHTMLString`（需显式开启，防 XSS）、`plain`、自定义 `icon` 插槽。
  5. **SSR**：非客户端返回空 handler，避免 `document` 访问。

### 3.6 Others（8 个基础组件 + 3 个虚拟化组件）

| 组件 | 源码现状 | 对齐落地思路 |
|------|----------|--------------|
| ConfigProvider | `config-provider/ConfigProvider.ts`：size/zIndex/locale | 用 `provide` 下发 size/zIndex/locale/button 配置；子组件通过 `useConfig()` 读取；补 `namespace` 与 `button` 配置项 |
| Watermark | `watermark/Watermark.ts`：canvas 生成 + 防篡改 | 补 `image`/`font`/`rotate`/`gap`/`offset` 与 `MutationObserver` 防删除；SSR 返回空容器 |
| Border | `border/Border.ts`：方向/线型 | 对齐 EP 的 `direction`/`border-style` 枚举与 CSS 变量，补 `color`/`width` |
| Color | `color/Color.ts`：色块展示 | 补 `color`/`show-alpha`/`predefine` 与点击复制 |
| ColorPickerPanel | `color-picker-panel/ColorPickerPanel.ts`：原生 color + 预设色板 | 作为 ColorPicker 的内嵌面板，补 HSV 区与 alpha 滑杆（见 3.2 ColorPicker） |
| DatePickerPanel | `date-picker-panel/DatePickerPanel.ts`：月历/周/年/月/范围网格 | 作为 DatePicker 的内嵌面板，补 `cell`/`header` 插槽与范围选择状态机 |
| InfiniteScroll | `infinite-scroll/InfiniteScroll.ts`：组件版无限滚动 | 复用指令逻辑，补 `loading`/`finished`/`immediate` 插槽 |
| ResizeObserver | `resize-observer/ResizeObserver.ts`：尺寸监听 | 补 `onResize` 参数与 SSR 降级（无 ResizeObserver 时用 window resize） |
| SelectV2 | `select-v2/SelectV2.ts`：共享 `selectProps` + `createFixedVirtual` | 与 Select 共享选项归一化/分组/远程逻辑，仅渲染层虚拟化；补 `height`/`itemHeight` 透传 |
| TreeV2 | `tree-v2/TreeV2.ts`：扁平化 + `createFixedVirtual` | 与 Tree 共享 `treeProps`，补懒加载后的扁平化增量更新 |
| TableV2 | `table-v2/TableV2.ts`：固定行高虚拟滚动 + 固定表头 | 补列宽拖拽、固定列与 `rowHeight` 可变高度的 `createVirtual` 分支 |

---

## 4. 无法 100% 对齐清单

> 说明：下表登记的是**当前实现与 EP 仍有可见差异**的组件。README 中这些组件仍标记 `✅ 100%`，表示对外 API 名称与调用方式保持兼容；具体差异以本表为准。

| 组件 | 差异项 | 原因 | 影响 | 规避方案 | 计划 |
|------|--------|------|------|----------|------|
| DatePicker | 无日历面板，使用原生 `input[type=date]`；缺 `disabled-date`/`cell` 插槽 | 早期以最小实现覆盖 v-model 与格式转换 | 交互与视觉与 EP 不一致；移动端表现依赖浏览器 | 使用 `DatePickerPanel` 组合，或业务层自渲染日历 | v1.x 切换为 Panel 实现 |
| DateTimePicker | 原生 `datetime-local` 包装；无时间列联动 | 同上 | 无法逐列选择时/分/秒 | 用 `DatePicker type="datetime"` + 时间面板组合 | 与 DatePicker 同步迁移 |
| TimePicker | 原生 `input[type=time]`；无三列面板/`arrow-control` | 原生控件成本最低 | 视觉/键盘体验差异 | 用原生控件或外部时间面板 | v1.x 自研面板 |
| TimeSelect | `editable` 仅保留 prop；无前缀图标插槽 | 列表选择已满足基本场景 | 用户不能手输时间 | 用候选列表选择 | v1.x 补可编辑输入 |
| Mention | 未实现 @ 触发浮层、键盘选择、插入提及项 | `MentionPanel` 已存在但未接线 | 仅能做受控 textarea，提及能力不可用 | 业务层监听输入并自行渲染候选 | v1.x 完成面板接线 |
| Cascader | `filterable` 未实现；无 `lazy/load`、多选 checkbox | 多列级联优先 | 大数据/搜索场景不可用 | 外部输入过滤 options；大数据改 TreeSelect | v1.x 补搜索/懒加载/多选 |
| TreeSelect | 无 `lazy/load`、`check-strictly` 父子联动、虚拟滚动 | 复用 Tree 的简化逻辑 | 大数据与懒加载场景受限 | 大数据用 TreeV2 + 自定义触发器 | v1.x 对齐 Tree 能力 |
| Slider | 无 `vertical`、`show-input`、键盘加减 | 仅实现水平拖拽 | 垂直布局/精确输入不可用 | 用 InputNumber + 自定义 CSS | v1.x 补齐 |
| Splitter | `sizePattern` 未生效；无嵌套布局与拖拽阈值折叠 | 百分比模型优先 | 像素级布局/嵌套分栏受限 | 用百分比 + `collapse-on-click-bar` | v1.x 补像素模型 |
| Tour | 无 step/indicator 插槽、target 缺失跳过、mask 动画 | 函数式 API 优先 | 自定义引导内容受限 | 用 `TourStep.content` + 业务按钮 | v1.x 补插槽 |
| Image | 预览无缩放/旋转/滚轮；无 `lazy`；`teleported` 未接线 | 基础预览优先 | 大图查看体验不足 | 接外部 image viewer 或自定义预览层 | v1.x 补 viewer |
| Calendar | 仅月视图；无 header 插槽/年切换/周视图 | 月历网格优先 | 日程/周视图场景不可用 | 用 DatePicker 或自定义 header | v1.x 补视图模式 |
| Carousel | 仅水平；无 `vertical`/`card`/`motion`；item name 未参与切换 | 基础轮播优先 | 卡片式/纵向轮播不可用 | 用 CSS 动画自定义 | v1.x 补方向与类型 |
| Transfer | 无 `render-content`/`footer` 插槽、`draggable`；`targetOrder` 三态未完全区分 | 列表移动优先 | 自定义渲染/排序受限 | 用默认插槽自定义内容 | v1.x 补插槽与排序 |
| ColorPicker | 无 HSV 取色区/alpha 滑杆；`ColorPickerPanel` 仍是原生 color | 色板 + HEX 已覆盖常用场景 | 精细取色体验不足 | 用原生 color input 或外部取色器 | v1.x 补 HSV 面板 |
| Upload | 无分片/`before-upload`/`http-request`/单文件取消/`file-list` v-model | 单请求 XHR 优先 | 大文件与受控列表场景受限 | 用 `progress` 事件 + 自定义列表 | v1.x 补分片与钩子 |
| Table | 固定列与多级表头未渲染；无树形/合并单元格/列插槽 | `flatColumns` 扁平化 + 基础渲染 | 复杂表格需二次封装 | 用 `TableV2` 或渲染函数 | v1.x 补表头递归与 sticky |
| Tree | 无 `load`/`filter-node-method`；`draggable` 未实现；无虚拟化 | 递归渲染优先 | 懒加载/拖拽/大数据受限 | 用 `TreeV2` 处理大数据 | v1.x 补懒加载与拖拽 |
| Menu | `router` 未接入 vue-router | 保持与路由解耦 | 点击不自动跳转 | 在 `select` 事件中手动 `router.push` | v1.x 可选注入 router |
| Tabs | 无 `lazy`/`before-leave`/拖拽排序 | TabPane 全量渲染 | 大页面首屏成本高 | 手动 `v-if` 控制内容 | v1.x 补懒加载 |
| Anchor | `show-animation` 为字符串；无 `bounds`/`marker` 插槽 | 滚动高亮优先 | 自定义动画/边界受限 | 用 class 自定义动画 | v1.x 对齐布尔/插槽 |
| Dialog/Drawer | `appendToBody`/`appendTo` 未实际挂载 | 渲染在组件树内 | 受父级 `overflow`/`transform` 影响 | 外层手动 `Teleport` 包裹 | v1.x 内置 Teleport |
| Tooltip/Popover | 无 `teleported`/`transition`/虚拟触发 | popper 渲染在 wrapper 内 | `overflow:hidden` 容器裁剪 | 提升层级或改用 Dialog | v1.x 内置 Teleport |
| Scrollbar | 水平 thumb 不可拖拽；缺 `always`/`min-size` | 垂直滚动优先 | 横向滚动体验不足 | 使用 `native` 模式 | v1.x 补水平拖拽 |
| Input | 无 `formatter`/`parser`/`show-word-limit` | 基础输入优先 | 格式化输入需业务层处理 | 业务层 watch + 格式化 | v1.x 补齐 |
| Select | 无 option-group/折叠 tag tooltip/`allow-create`/内置虚拟滚动 | 基础选择优先 | 分组与大数据场景受限 | 用扁平 options + SelectV2 | v1.x 补分组与虚拟化 |
| Form | 无 `scroll-to-error`/`validate-on-rule-change` | 校验核心已可用 | 错误定位需业务处理 | 手动 `scrollIntoView` | v1.x 补 Form 方法 |
| Button | 无 `tag`/`color`/`dark`/`auto-insert-space` | 基础按钮优先 | 链接式按钮需改用 Link | 用 `Link` 或 `class` 替代 | v1.x 补齐 |
| Message/Notification | handler 仅 `close`，无 `update` | 队列模型已支持新增/关闭 | 动态更新需关闭后重建 | 关闭后重新创建 | v1.x 增加 update |

---

## 5. 验收标准

### 5.1 单组件验收清单

每个组件在合并前必须完成下表并归档到对应 PR / 文档：

| 检查项 | 通过标准 | 证据 |
|--------|----------|------|
| Props 全量 | 对照 EP 文档 Props 表格逐项打勾；类型/default/可选值一致 | API 表格截图或 `scripts/parse-api.mjs` 生成结果 |
| Events 全量 | 事件名、payload 顺序、触发时机一致；`v-model` 可用 | 单测 `wrapper.emitted()` 断言 |
| Slots 全量 | 插槽名与 slot props 一致；默认插槽可用 | 组件测试 + 文档示例 |
| Methods 全量 | `expose` 方法名/参数/返回值一致 | 模板 ref 单测 |
| 样式类名 | 根节点与内部 BEM 和 EP 映射；无遗漏 modifier | class 快照测试 |
| 差异登记 | 所有未闭环差异写入第 4 章与 README 备注 | 文档 diff |
| 回归 | `npm run typecheck`、`npm test`、E2E 通过 | CI 结果 |

### 5.2 逐项打勾方法

1. 打开 EP 对应组件文档页，复制 **Props / Events / Slots / Exposes** 四张表到验收记录。
2. 按行对照 `packages/components/src/<component>/<Component>.ts` 的 `xxxProps`、`emits`、`setup` 返回值与渲染分支；能通过 `grep` 找到同名 prop 即打勾，否则标差异。
3. 对每个差异标注 P0/P1/P2，并在第 4 章补一行（组件 / 差异项 / 原因 / 影响 / 规避方案 / 计划）。
4. 组件合并前由另一名维护者复核清单；复核通过才允许 README 标记 `✅ 100%`。
5. 发版前运行 `scripts/prepublish-check.mjs` 与 `scripts/verify-treeshake.mjs`，确认 API 导出、类型声明与摇树结果未回退。

### 5.3 完成定义（Definition of Done）

- 五维度清单全部打勾，或差异已登记且有明确规避方案。
- README 组件表、备注、本方案第 4 章三处信息一致。
- `npm run typecheck` 零错误，单测与 E2E 全绿。
- 新增/变动的 Props、Events、Slots 已同步到 `packages/docs-site` 的组件文档。