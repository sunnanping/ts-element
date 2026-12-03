# ts-element v1.0 API 稳定性与迁移指南

> 文档版本：v1.0
> 适用版本：`ts-element@1.0.0` 及后续 `1.x`
> 更新日期：2026-12-01

---

## 一、语义化版本策略

ts-element 从 v1.0 起严格遵循 [SemVer 2.0.0](https://semver.org/lang/zh-CN/)，版本号格式为 `MAJOR.MINOR.PATCH`。

| 版本位 | 触发条件 | 示例 |
|--------|----------|------|
| **MAJOR**（主版本） | 删除或重命名**稳定 API**；修改 Events 的 payload 结构；修改 Props 默认行为；修改 CSS 变量名 / BEM 类名；修改包入口或子路径导出 | `1.4.2` → `2.0.0` |
| **MINOR**（次版本） | 新增组件；新增**可选** Props / Events / Slots；新增语言包、主题预设、按需样式产物；标记废弃（deprecated）；`experimental` 组件的 API 调整 | `1.2.0` → `1.3.0` |
| **PATCH**（修订版） | 缺陷修复；类型定义修正；样式像素级修复；文档修正；内部实现重构（不改变对外行为） | `1.0.0` → `1.0.1` |

### 冻结与废弃规则

1. **冻结起点**：v1.0.0 发布后，所有标记为「稳定」的组件 API 进入冻结状态。
2. **新增永远向后兼容**：v1.x 只允许「新增可选能力」，不允许把可选 Props 改为必填、不允许收窄类型、不允许改变已有默认值。
3. **废弃流程**：计划移除的 API 先在次版本（MINOR）中标记 `@deprecated` 并在文档与运行时给出警告，**至少保留一个 MINOR 周期**，下一个 MAJOR 才可移除。
4. **experimental 例外**：标 `experimental` 的组件/API 不受冻结保护，允许在 MINOR 中调整，但必须在该版本的 CHANGELOG 中列明。
5. **不冻结项**：内部未导出的模块、DOM 层级与节点结构、未以 `--ts-` 暴露的 SASS 变量、源码文件组织方式。

---

## 二、稳定 API 清单

### 2.1 冻结范围

v1.0 起，下列对外契约视为稳定，受 SemVer 保护：

| 契约层 | 冻结内容 |
|--------|----------|
| **Props** | 名称、类型、默认值、是否必填 |
| **Events** | 事件名（`update:modelValue` / kebab-case）、回调参数的结构与顺序 |
| **Slots** | 插槽名、作用域参数（slot props）的字段 |
| **类型导出** | `XxxProps` / `XxxEmits` 等公共类型名与字段 |
| **函数式 API** | `message` / `notification` / `confirm` / `alert` / `prompt` 的方法签名与返回 Handler |
| **指令** | `v-loading`、`v-infinite-scroll` 的名称与绑定值语义 |
| **样式契约** | `--ts-*` CSS 变量名、`.ts-*` BEM 类名、`ts-element-ui/theme-chalk/components/<name>.css` 路径 |
| **包入口** | `ts-element-ui`、`ts-element-ui/theme-chalk/style.css`、`ts-element-ui/theme-chalk/components/*`、`ts-element-ui/resolver`、`ts-element-ui/nuxt` |
| **国际化** | `setLocale(lang, msgs?)`、`registerLocale(lang, msgs)`、`useLocale()`、内置 8 种语言标识 |

### 2.2 稳定组件

除下表 2.3 的 `experimental` 项外，其余组件 Props / Events / Slots 均视为稳定并冻结。

### 2.3 experimental 组件（不冻结）

| 组件 | 标记原因 | 风险说明 |
|------|----------|----------|
| `TsBorder` | 对齐 EP 2.11 新增设计 Token 组件，EP 侧仍在演进 | Props 可能随 EP 调整 |
| `TsColor` | 同上 | 展示型组件，字段可能扩展 |
| `TsColorPickerPanel` | EP 2.11 面板级组件 | 面板交互 API 可能调整 |
| `TsDatePickerPanel` | EP 2.11 面板级组件 | 同上 |
| `TsInputOTP` | EP 2.11 新组件 | 单元格行为与校验细节可能调整 |
| `TsMention` | EP 2.9+ 新组件 | 触发策略与建议列表 API 可能调整 |
| `TsInputTag` | EP 2.9+ 新组件 | 同上 |
| `TsDateTimePicker` | EP 2.11 组合型选择器 | 组合 Props 可能调整 |
| `TsInfiniteScroll`（组件形态） | 指令的组件化封装，非 EP 原生组件 | 与指令二选一，API 可能收敛 |
| `TsResizeObserver` | 非 EP 原生组件，属能力封装 | API 可能调整 |

> 标记方式：上述组件在文档 API 表与后续 CHANGELOG 中以 `experimental` 标注；升级到 v1.x 时请关注对应条目。

---

## 三、从 Element Plus 迁移指南

### 3.1 包名映射

| Element Plus | ts-element |
|--------------|-----------|
| `element-plus` | `ts-element-ui` |
| `element-plus/es` / `element-plus/lib` | 无需区分，统一从 `ts-element-ui` 导入 |
| `element-plus/dist/index.css` | `ts-element-ui/theme-chalk/style.css` |
| `@element-plus/icons-vue` | 内置图标注册：`registerIcons()` / `getIcon()`（无需额外包） |
| `unplugin-vue-components` 的 `ElementPlusResolver` | `TSElementResolver`（可从 `ts-element-ui/resolver` 导入） |

```diff
- import ElementPlus from 'element-plus'
- import 'element-plus/dist/index.css'
+ import TSElement from 'ts-element-ui'
+ import 'ts-element-ui/theme-chalk/style.css'

  const app = createApp(App)
- app.use(ElementPlus)
+ app.use(TSElement)
```

### 3.2 组件名映射（全 81 项）

命名规律：**`El` 前缀 → `Ts` 前缀**，其余名称大小写保持一致。下表按官方分类列出全部 81 个组件项（含函数式组件、指令与工具型组件）。

#### Basic（6）

| Element Plus | ts-element | 备注 |
|--------------|-----------|------|
| `ElButton` | `TsButton` | — |
| `ElIcon` | `TsIcon` | 图标通过 `registerIcons` 注册 |
| `ElLink` | `TsLink` | — |
| `ElSpace` | `TsSpace` | — |
| `ElScrollbar` | `TsScrollbar` | — |
| `ElRow` / `ElCol` / `ElContainer` / `ElHeader` / `ElAside` / `ElMain` / `ElFooter` | `TsRow` / `TsCol` / `TsContainer` / `TsHeader` / `TsAside` / `TsMain` / `TsFooter` | 合并为 `grid` 模块，占 1 个组件项 |

#### Form（23）

| Element Plus | ts-element | 备注 |
|--------------|-----------|------|
| `ElInput` | `TsInput` | — |
| `ElInputNumber` | `TsInputNumber` | — |
| `ElSelect` | `TsSelect` | — |
| `ElAutocomplete` | `TsAutocomplete` | — |
| `ElCascader` | `TsCascader` | — |
| `ElTreeSelect` | `TsTreeSelect` | — |
| `ElRadio` / `ElRadioGroup` | `TsRadio` / `TsRadioGroup` | — |
| `ElCheckbox` / `ElCheckboxGroup` | `TsCheckbox` / `TsCheckboxGroup` | — |
| `ElSwitch` | `TsSwitch` | — |
| `ElSlider` | `TsSlider` | — |
| `ElTimePicker` | `TsTimePicker` | — |
| `ElTimeSelect` | `TsTimeSelect` | — |
| `ElDatePicker` | `TsDatePicker` | — |
| `ElDateTimePicker` | `TsDateTimePicker` | `experimental` |
| `ElRate` | `TsRate` | — |
| `ElUpload` | `TsUpload` | — |
| `ElColorPicker` | `TsColorPicker` | — |
| `ElTransfer` | `TsTransfer` | — |
| `ElForm` / `ElFormItem` | `TsForm` / `TsFormItem` | 规则校验走自研 `validator` |
| `ElInputTag` | `TsInputTag` | `experimental` |
| `ElInputOTP` | `TsInputOTP` | `experimental` |
| `ElMention` | `TsMention` | `experimental` |
| `ElSelectV2` | `TsSelectV2` | 内置虚拟滚动 |

#### Data（26）

| Element Plus | ts-element | 备注 |
|--------------|-----------|------|
| `ElTable` / `ElTableColumn` | `TsTable` | 列配置改为 `columns` 数组，不再使用 `ElTableColumn` 子组件 |
| `ElTableV2` | `TsTableV2` | 虚拟滚动 |
| `ElPagination` | `TsPagination` | — |
| `ElTag` | `TsTag` | — |
| `ElProgress` | `TsProgress` | — |
| `ElBadge` | `TsBadge` | — |
| `ElAvatar` | `TsAvatar` | — |
| `ElSkeleton` / `ElSkeletonItem` | `TsSkeleton` / `TsSkeletonItem` | — |
| `ElEmpty` | `TsEmpty` | — |
| `ElResult` | `TsResult` | — |
| `ElDescriptions` / `ElDescriptionsItem` | `TsDescriptions` / `TsDescriptionsItem` | — |
| `ElTimeline` / `ElTimelineItem` | `TsTimeline` / `TsTimelineItem` | — |
| `ElTree` | `TsTree` | — |
| `ElTreeV2` | `TsTreeV2` | 虚拟滚动 |
| `ElImage` | `TsImage` | — |
| `ElCalendar` | `TsCalendar` | — |
| `ElCarousel` / `ElCarouselItem` | `TsCarousel` / `TsCarouselItem` | — |
| `ElSegmented` | `TsSegmented` | — |
| `ElStatistic` | `TsStatistic` | — |
| `ElCard` | `TsCard` | — |
| `ElBacktop` | `TsBacktop` | — |
| `ElDivider` | `TsDivider` | — |
| `ElSplitter` | `TsSplitter` | — |
| `ElTour` | `TsTour` | — |
| `ElText` / `ElTitle` | `TsText` / `TsTitle`（`TsTypography` 体系） | 另提供 `TsParagraph` / `TsTypographyLink` |
| `ElCollapse` / `ElCollapseItem` | `TsCollapse` / `TsCollapseItem` | — |

#### Navigation（8）

| Element Plus | ts-element | 备注 |
|--------------|-----------|------|
| `ElMenu` / `ElMenuItem` / `ElSubMenu` | `TsMenu` / `TsMenuItem` / `TsSubMenu` | — |
| `ElTabs` / `ElTabPane` | `TsTabs` / `TsTabPane` | — |
| `ElBreadcrumb` / `ElBreadcrumbItem` | `TsBreadcrumb` / `TsBreadcrumbItem` | — |
| `ElSteps` / `ElStep` | `TsSteps` / `TsStep` | — |
| `ElDropdown` / `ElDropdownMenu` / `ElDropdownItem` | `TsDropdown` / `TsDropdownMenu` / `TsDropdownItem` | — |
| `ElPageHeader` | `TsPageHeader` | EP 已废弃该组件，TS 保留兼容 |
| `ElAffix` | `TsAffix` | — |
| `ElAnchor` / `ElAnchorLink` | `TsAnchor` / `TsAnchorLink` | — |

#### Feedback（9）

| Element Plus | ts-element | 备注 |
|--------------|-----------|------|
| `ElDialog` | `TsDialog` | — |
| `ElDrawer` | `TsDrawer` | — |
| `ElTooltip` | `TsTooltip` | — |
| `ElPopover` | `TsPopover` | — |
| `ElPopconfirm` | `TsPopconfirm` | — |
| `ElMessage` | `message` | 函数式，非组件 |
| `ElNotification` | `notification` | 函数式，非组件 |
| `ElMessageBox` | `alert` / `confirm` / `prompt` | 函数式，拆为三个具名函数 |
| `ElAlert` | `TsAlert` | — |

#### Others（8）

| Element Plus | ts-element | 备注 |
|--------------|-----------|------|
| `ElConfigProvider` | `TsConfigProvider` | 提供 `locale` / `size` / `zIndex` / `namespace` |
| `ElBorder` | `TsBorder` | `experimental` |
| `ElColor` | `TsColor` | `experimental` |
| `ElWatermark` | `TsWatermark` | — |
| `ElInfiniteScroll` | `TsInfiniteScroll` / `v-infinite-scroll` | 组件与指令两种形态 |
| `ElColorPickerPanel` | `TsColorPickerPanel` | `experimental` |
| `ElDatePickerPanel` | `TsDatePickerPanel` | `experimental` |
| `ElResizeObserver` | `TsResizeObserver` | 能力封装组件 |

#### 指令（1）

| Element Plus | ts-element | 备注 |
|--------------|-----------|------|
| `v-loading`（`ElLoading`） | `v-loading`（`vLoading`） | 仅提供指令形态，无 `ElLoading.service()`；如需服务式可改用 `v-loading` 绑定布尔值 |

> 说明：以上 6 + 23 + 26 + 8 + 9 + 8 + 1 = **81** 个组件项，与组件目录一一对应。

### 3.3 样式引入差异

| Element Plus | ts-element |
|--------------|-----------|
| `import 'element-plus/dist/index.css'` | `import 'ts-element-ui/theme-chalk/style.css'` |
| `import 'element-plus/theme-chalk/el-button.css'` | `import 'ts-element-ui/theme-chalk/components/button.css'` |
| SCSS 定制 `@forward 'element-plus/theme-chalk/src/common/var.scss'` | 覆盖 CSS 变量 `--ts-*`，或使用 `ts-element-ui/theme-chalk/src/index.scss` |

- **全量样式**：`style.css` 一份即可。
- **按需样式**：共 **44 个组件级 CSS**，位于 `ts-element-ui/theme-chalk/components/<name>.css`，配合按需导入可显著减小 CSS 体积。
- **主题预设**：内置 `element` / `ant` / `vuetify` / `tailwind` / `naive` 5 套，通过 `applyTheme(name)` 应用；暗黑模式切换 `<html class="dark">`。
- 类名前缀由 `el-` 变为 `ts-`，自定义样式中的 `.el-*` 选择器需同步替换为 `.ts-*`。

### 3.4 函数式 API 差异

```diff
- import { ElMessage, ElNotification, ElMessageBox } from 'element-plus'
+ import { message, notification, confirm } from 'ts-element-ui'

- ElMessage.success('保存成功')
+ message.success('保存成功')

- ElNotification({ title: '提示', message: '完成' })
+ notification({ title: '提示', message: '完成' })

- ElMessageBox.confirm('确认删除？', '提示', { type: 'warning' })
+ confirm('确认删除？', '提示', { type: 'warning' })
```

- 全局注册后亦可使用 `this.$message` / `this.$notify`；`MessageBox` 无 `$msgbox` 全局方法，需显式导入 `confirm` / `alert` / `prompt`。
- 返回值为带 `close()` 的 Handler，与 EP 一致；批量关闭使用 `closeAll()` / `closeAllNotifications()`。

### 3.5 常见坑

#### 1）`v-loading` 指令

EP 中 `ElLoading` 既是指令又是服务，ts-element **只提供指令**：

```vue
<div v-loading="loading">内容</div>
```

- 全局 `app.use(TSElement)` 已自动注册 `v-loading` 与 `v-infinite-scroll`。
- 按需使用时需手动注册：

```ts
import { vLoading } from 'ts-element-ui'
app.directive('loading', vLoading)
```

- 不存在 `ElLoading.service({ fullscreen: true })`，请改用根节点绑定 `v-loading`。

#### 2）`ConfigProvider`

```vue
<TsConfigProvider size="small" :z-index="3000">
  <App />
</TsConfigProvider>
```

- 支持 `locale` / `size` / `zIndex` / `namespace` 四项，**不包含** EP 的 `button`、`message` 等细粒度配置对象。
- 组件内读取配置使用 `useConfig()`。

#### 3）locale 设置方式

EP 通过 `app.use(ElementPlus, { locale: zhCn })` 注入；ts-element 的 `install()` **不接收 locale 参数**，需单独调用：

```ts
import TSElement, { installI18n, setLocale } from 'ts-element-ui'

const app = createApp(App)
app.use(TSElement)
installI18n(app, 'zh-cn') // 安装时指定
// 或运行时切换
setLocale('en')
```

- 内置 8 种语言：`zh-cn` / `en` / `ja` / `ko` / `fr` / `de` / `es` / `ru`。
- 自定义语言包：`registerLocale('zh-tw', myMessages)` 或 `setLocale('zh-tw', myMessages)`。
- 组件内使用 `useLocale()` 的 `t(key, params)`；locale 键缺失时原样返回 key。

#### 4）表格列写法

```diff
- <ElTable :data="rows">
-   <ElTableColumn prop="name" label="姓名" />
- </ElTable>
+ <TsTable :data="rows" :columns="[{ prop: 'name', label: '姓名' }]" />
```

#### 5）自动导入

```ts
// vite.config.ts
import Components from 'unplugin-vue-components/vite'
import { TSElementResolver } from 'ts-element-ui/resolver'

export default defineConfig({
  plugins: [Components({ resolvers: [TSElementResolver()] })],
})
```

### 3.6 迁移步骤速查

1. 卸载 `element-plus` 与 `@element-plus/icons-vue`。
2. 安装 `ts-element-ui`，替换全局注册与样式入口。
3. 全局搜索替换 `El` 前缀组件名为 `Ts` 前缀（注意 `ElMessage` 等函数式 API 需改为小写函数）。
4. 替换 `.el-` 样式选择器为 `.ts-`，或改用 `--ts-*` 变量。
5. 调整 locale 注入方式与表格列写法。
6. 运行类型检查与页面回归，重点验证弹层、表格、上传、日期组件。

---

## 四、破坏性变更记录（v0.x → v1.0）

> **重要说明**：v0.x 期间未在 npm 正式发布，`1.0.0` 是首个公开发行版本。因此对通过 npm 安装的最终用户**不存在需要迁移的运行时破坏性变更**。以下记录面向曾直接引用源码/内部构建的早期使用者，以及内部迭代中的行为修正。

| 阶段 | 变更 | 类型 | 影响与处理 |
|------|------|------|------------|
| v0.1 → v0.2 | 新增 6 个边缘组件（Border / Color / ColorPickerPanel / DatePickerPanel / InfiniteScroll / ResizeObserver） | 新增 | 无破坏 |
| v0.2 | 组件总数达到 81，组件目录与 EP 清单对齐 | 新增 | 无破坏 |
| v0.2 | `Image` 组件目录已存在但主入口未导出，v0.2/Phase 8 修复为正常导出 | 缺陷修复 | 此前 `<TsImage>` 无法解析，现可用 |
| v0.3 | 文档站拆分为 EN / ZH 双语，组件文档自动生成 | 工具链 | 仅影响文档构建 |
| v0.4 | 产物分包：`ts-element-ui` 主入口 re-export `components` / `hooks` / `locale` | 构建产物 | 统一从 `ts-element-ui` 导入；`utils` 未对外 re-export（避免与 `Color` 冲突），需从 `@ts-element-ui/utils` 导入 |
| v0.4 | `install()` 统一注册名称为 `Ts` 前缀 | 命名 | 模板中使用 `<TsButton>` 等名称 |
| v1.0 | `Menu` 的 `select` 事件由「不触发」修正为「正常触发」，`indexPath` 含 SubMenu 父级索引 | 行为修正 | 监听 `select` 的代码开始收到事件，属修复而非破坏 |
| v1.0 | `Table` 表头全选框正式挂载，触发 `select-all` / `selection-change` | 行为修正 | 此前全选不可用 |
| v1.0 | `Upload` 卸载时正确 `abort` 未完成请求 | 缺陷修复 | 不再产生悬挂请求 |
| v1.0 | `components` 的 d.ts 由单文件（`rollupTypes: true`）改为多文件输出 | 构建内部 | 公共类型名不变，不影响业务代码；`main` 包仍为单文件 |
| v1.0 | 新增 44 个按需 CSS 产物与 8 语言、5 主题预设 | 新增 | 无破坏 |

### v1.0 起的兼容承诺

- `1.x` 不会删除或重命名稳定组件的 Props / Events / Slots。
- `1.x` 不会改变已有 Props 的默认值或 Events payload 结构。
- 新增能力一律以可选形式提供。
- 破坏性变更只发生在 `2.0.0`，并提前至少一个 MINOR 周期给出废弃警告。

---

## 五、升级检查清单

从 `element-plus` 或 `ts-element@0.x` 升级到 `ts-element@1.0.0` 时逐项确认：

- [ ] 已移除 `element-plus`、`@element-plus/icons-vue` 依赖
- [ ] 已安装 `ts-element@^1.0.0`，Vue 版本 ≥ 3.4、Node ≥ 18
- [ ] 全局注册改为 `app.use(TSElement)`，并引入 `ts-element-ui/theme-chalk/style.css`
- [ ] 所有 `ElXxx` 组件已替换为 `TsXxx`（可全局搜索 `<El` 与 `El` 导入）
- [ ] `ElMessage` / `ElNotification` / `ElMessageBox` 已改为 `message` / `notification` / `confirm`
- [ ] `ElLoading.service()` 已改为 `v-loading` 指令用法
- [ ] `ElTableColumn` 已改为 `:columns` 数组配置
- [ ] locale 注入已改为 `installI18n(app, lang)` 或 `setLocale(lang)`
- [ ] 自定义样式中的 `.el-*` 已替换为 `.ts-*`，或改用 `--ts-*` CSS 变量
- [ ] 图标已通过 `registerIcons` / `getIcon` 注册
- [ ] 自动导入已配置 `TSElementResolver`
- [ ] `tsc --noEmit` 0 错误
- [ ] 单元测试与 E2E 回归通过
- [ ] 若使用 `experimental` 组件，已阅读对应风险说明
- [ ] SSR 项目已确认弹层/浏览器 API 组件被 `<ClientOnly>` 或客户端守卫包裹