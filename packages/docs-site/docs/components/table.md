---
page: TsTable
title: 表格
prev: /guide/quick-start
---

# 表格 · TsTable

> TypeScript-first implementation of Element Plus `TsTable`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTable } from 'ts-element-ui'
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
  <TsTable></TsTable>
</template>

<script setup>
import { TsTable } from 'ts-element-ui'

// 表格 — replace with real props for your use case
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
| `height` | `[String` | undefined | — |  |
| `maxHeight` | `[String` | undefined | — |  |
| `highlightCurrentRow` | `Boolean` | false | — |  |
| `rowKey` | `[String` | '' | — |  |
| `rowStyle` | `[Object` | undefined | — |  |
| `rowClass` | `[String` | undefined | — |  |
| `emptyText` | `String` | '暂无数据' | — |  |
| `showHeader` | `Boolean` | true | — |  |
| `showSummary` | `Boolean` | false | — |  |
| `summaryMethod` | `Function as PropType<(columns: TableColumn[]` | undefined | — |  |
| `defaultSort` | `Object` | () => ({}) | — |  |
| `loading` | `Boolean` | false | — |  |
| `loadingText` | `String` | '加载中' | — |  |
| `fit` | `Boolean` | true | — |  |
| `nativeScrollbar` | `Boolean` | true | — |  |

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

This component implements the Element Plus `TsTable` API. See the [Element Plus docs](https://element-plus.org/en-US/component/table.html) for upstream reference.
