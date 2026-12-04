# Changelog

All notable changes to ts-element will be documented here.

## [1.3.0] - 2026-12-04

### Added
- 历史死属性全量落地：41 个「已声明未实现」的 props 全部补上真实行为，`check:dead-props` 归零
  - Form：`disabled` 全表单禁用（class + 内容区不可交互）
  - Button：`text` 文字按钮
  - Checkbox / Radio：组级 `fill`、`textColor` 与 Checkbox 组级 `min` / `max`
  - Input：textarea `autosize` 自适应高度、`validateEvent` 联动表单校验
  - Switch：`borderColor`、`validateEvent`
  - InputOTP：`separated` 分隔符
  - Mention：`clearable` 清空
  - Dialog：`appendToBody` / `appendTo` / `draggable` / `closeIcon`
  - Drawer：`appendToBody`
  - Tooltip：`arrowOffset` / `stopPopperMouseEvent`
  - Image：`teleported`
  - Pagination：`zIndex`
  - Select：`noMatchText` / `collapseTagsTooltip` / `allowCreate` / `defaultFirstOption` / `empty` / `popperWidth`
  - TreeSelect：`checkStrictly` / `collapseTagsTooltip`
  - Autocomplete：`selectWhenUnmatched`
  - DatePickerPanel：`hoverDate`
  - TimeSelect：`editable`
  - Table：`maxHeight` / `defaultSort` / `nativeScrollbar`
  - Slider：`showInput`
  - Divider：`borderStyle`
  - Anchor：`boundsShape`
  - InfiniteScroll：`useCapture`

## [1.2.0] - 2026-12-03

### Added
- Table：树形数据、`span-method` 合并单元格、多级表头、列宽拖拽
- TreeV2：懒加载与过滤

## [1.1.0] - 2026-12-02

### Added
- DatePicker 面板化/范围选择/视图切换，TimePicker 三列面板
- ColorPicker HSV 面板，Cascader 搜索与懒加载，Mention 定位与键盘导航

## [1.0.1] - 2026-12-01

### Fixed
- Table `fixed` 固定列真实实现，Tree `draggable` 处理
- 新增属性-实现一致性检查脚本

## Unreleased

### Added
- 81/81 Element Plus components (100% coverage)
- 6 self-built utility modules (position/date/validator/color/lodash/virtual/env)
- VitePress docs site with EN + ZH bilingual support
- Playwright E2E tests (15 cases)
- Vitest unit tests (46 components / 300+ cases)
- 8 i18n languages (zh-cn/en/ja/ko/fr/de/es/ru)
- SSR rendering guards (26 components)
- Theme presets (5 built-in: element/ant/vuetify/tailwind/naive)
- unplugin-vue-components resolver
- GlobalComponents TypeScript declarations
- GitHub Actions CI + Release workflows

### Performance
- Bundle size: 73 KB gzip (vs Element Plus ~800 KB = 11× smaller)
- Zero runtime dependencies (except Vue 3)

## [0.1.0] - 2026-12-01

### Initial Release
- 75+ components
- Self-built utils (no @floating-ui/dayjs/async-validator/lodash)
- CSS variables theming + dark mode
