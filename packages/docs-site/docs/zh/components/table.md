---
page: TsTable
title: 表格
prev: /guide/quick-start
---

# 表格 · TsTable

> TypeScript 原生实现 of Element Plus `TsTable`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTable } from 'ts-element-ui'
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
  <TsTable></TsTable>
</template>

<script setup>
import { TsTable } from 'ts-element-ui'

// 表格 — replace with real props for your use case
</script>
```
:::

## 属性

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

## 事件

*暂无事件.*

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

本组件实现了 Element Plus 的 `TsTable` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/table.html) for upstream reference.
