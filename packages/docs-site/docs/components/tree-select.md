---
page: TsTreeSelect
title: 树选择
prev: /guide/quick-start
---

# 树选择 · TsTreeSelect

> TypeScript-first implementation of Element Plus `TsTreeSelect`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTreeSelect } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## Basic Usage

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

## Props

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

## Emits

| Name | Description |
|------|-------------|
| `change` |  |

## Slots

| Name | Description |
|------|-------------|
| `default` | Default content slot |

## Style Customization

All components use CSS variables for theming. Override via:

```css
:root { --ts-color-primary: #3b82f6; }
html.dark { --ts-color-primary: #60a5fa; }
```

## API Compatibility

This component implements the Element Plus `TsTreeSelect` API. See the [Element Plus docs](https://element-plus.org/en-US/component/tree-select.html) for upstream reference.
