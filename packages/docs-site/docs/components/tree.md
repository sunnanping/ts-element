---
page: TsTree
title: 树
prev: /guide/quick-start
---

# 树 · TsTree

> TypeScript-first implementation of Element Plus `TsTree`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTree } from 'ts-element-ui'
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
  <TsTree></TsTree>
</template>

<script setup>
import { TsTree } from 'ts-element-ui'

// 树 — replace with real props for your use case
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
| `draggable` | `Boolean` | false | — |  |
| `expandOnClickNode` | `Boolean` | false | — |  |
| `highlightCurrent` | `Boolean` | false | — |  |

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

This component implements the Element Plus `TsTree` API. See the [Element Plus docs](https://element-plus.org/en-US/component/tree.html) for upstream reference.
