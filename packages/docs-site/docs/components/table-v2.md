---
page: TsTableV2
title: 虚拟化表格
prev: /guide/quick-start
---

# 虚拟化表格 · TsTableV2

> TypeScript-first implementation of Element Plus `TsTableV2`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTableV2 } from 'ts-element-ui'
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
  <TsTableV2></TsTableV2>
</template>

<script setup>
import { TsTableV2 } from 'ts-element-ui'

// 虚拟化表格 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `data` | `Array as PropType<Record<string` | () => [] | — |  |
| `columns` | `Array as PropType<TableColumn[]>` | () => [] | — |  |
| `border` | `Boolean` | false | — |  |
| `stripe` | `Boolean` | false | — |  |
| `size` | `PropType<TableSize>` | 'default' | — |  |
| `height` | `[String` | 400 | — | 表格总高度 */ |
| `fixed` | `Boolean` | true | — | 固定表头 */ |
| `rowHeight` | `Number` | 48 | — | 行高 */ |
| `headerHeight` | `Number` | 55 | — | 表头高度 */ |
| `highlightCurrentRow` | `Boolean` | false | — |  |
| `rowKey` | `[String` | '' | — |  |
| `rowStyle` | `[Object` | undefined | — |  |
| `rowClass` | `[String` | undefined | — |  |
| `emptyText` | `String` | '暂无数据' | — |  |
| `showHeader` | `Boolean` | true | — |  |
| `loading` | `Boolean` | false | — |  |
| `loadingText` | `String` | '加载中' | — |  |

## Emits

*No emits available.*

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

This component implements the Element Plus `TsTableV2` API. See the [Element Plus docs](https://element-plus.org/en-US/component/table-v2.html) for upstream reference.
