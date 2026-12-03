---
page: TsTreeSelect
title: 树选择
prev: /guide/quick-start
---

# 树选择 · TsTreeSelect

> TypeScript 原生实现 of Element Plus `TsTreeSelect`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTreeSelect } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

:::demo
```vue
<template>
  <TsTreeSelect></TsTreeSelect>
</template>

<script setup>
import { TsTreeSelect } from 'ts-element-ui'

// 树选择 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | undefined | — | 绑定值 */ |
| `data` | `Array as PropType<TreeSelectNodeData[]>` | () => [] | — | 树形数据 */ |
| `props` | `Object as PropType<TreeSelectPropsConfig>` | () => ({ label: 'label' | — | props 映射配置 */ |
| `placeholder` | `String` | '请选择' | — | 占位符 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `clearable` | `Boolean` | false | — | 是否可清空 */ |
| `multiple` | `Boolean` | false | — | 是否多选 */ |
| `showCheckbox` | `Boolean` | false | — | 是否显示复选框 */ |
| `checkStrictly` | `Boolean` | false | — | 是否父子不关联 */ |
| `collapseTags` | `Boolean` | false | — | 是否折叠多选标签 */ |
| `collapseTagsTooltip` | `Boolean` | false | — | 折叠标签 tooltip */ |
| `filterable` | `Boolean` | false | — | 是否可搜索 */ |
| `dropdownWidth` | `[String` | '' | — | 下拉框宽度 */ |
| `dropdownHeight` | `[String` | 274 | — | 下拉框高度 */ |
| `class` | `[String` | '' | — | 自定义类名 */ |
| `style` | `[String` | '' | — |  |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |

## 插槽

| Name | Description |
|------|-------------|
| `default` | Default content slot |

## 样式定制

All components use CSS variables for theming. Override via:

```css
:root { --ts-color-primary: #3b82f6; }
html.dark { --ts-color-primary: #60a5fa; }
```

## API 兼容性

本组件实现了 Element Plus 的 `TsTreeSelect` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/tree-select.html) for upstream reference.
