---
page: TsTableV2
title: 虚拟化表格
prev: /guide/quick-start
---

# 虚拟化表格 · TsTableV2

> TypeScript 原生实现 of Element Plus `TsTableV2`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTableV2 } from 'ts-element-ui'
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
  <TsTableV2></TsTableV2>
</template>

<script setup>
import { TsTableV2 } from 'ts-element-ui'

// 虚拟化表格 — replace with real props for your use case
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

本组件实现了 Element Plus 的 `TsTableV2` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/table-v2.html) for upstream reference.
