---
page: TsTreeV2
title: 虚拟化树
prev: /guide/quick-start
---

# 虚拟化树 · TsTreeV2

> TypeScript-first implementation of Element Plus `TsTreeV2`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTreeV2 } from 'ts-element-ui'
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
  <TsTreeV2></TsTreeV2>
</template>

<script setup>
import { TsTreeV2 } from 'ts-element-ui'

// 虚拟化树 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `data` | `Array as PropType<TreeNodeData[]>` | () => [] | — |  |
| `props` | `Object as PropType<TreePropsConfig>` | () => ({ label: 'label' | — |  |
| `nodeKey` | `String` | '' | — |  |
| `defaultExpandedKeys` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `defaultCheckedKeys` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `showCheckbox` | `Boolean` | false | — |  |
| `checkStrictly` | `Boolean` | false | — |  |
| `highlightCurrent` | `Boolean` | false | — |  |
| `height` | `Number` | 400 | — | 虚拟滚动视口高度 */ |
| `itemHeight` | `Number` | 32 | — | 每项高度 */ |

## Emits

| Name | Description |
|------|-------------|
| `nodeClick` |  |
| `nodeExpand` |  |
| `nodeCollapse` |  |
| `check` |  |
| `checkedKeys` |  |
| `currentChange` |  |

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

This component implements the Element Plus `TsTreeV2` API. See the [Element Plus docs](https://element-plus.org/en-US/component/tree-v2.html) for upstream reference.
