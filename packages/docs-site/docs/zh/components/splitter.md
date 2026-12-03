---
page: TsSplitter
title: 分隔面板
prev: /guide/quick-start
---

# 分隔面板 · TsSplitter

> TypeScript 原生实现 of Element Plus `TsSplitter`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsSplitter } from 'ts-element-ui'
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
  <TsSplitter></TsSplitter>
</template>

<script setup>
import { TsSplitter } from 'ts-element-ui'

// 分隔面板 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `layout` | `PropType<SplitterLayout>` | 'horizontal' | — |  |
| `collapseOnClickBar` | `Boolean` | false | — |  |
| `draggingNumberRange` | `Array as unknown as PropType<[number` | () => [0 | — |  |
| `barSize` | `Number` | 4 | — |  |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |
| `collapse` |  |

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

本组件实现了 Element Plus 的 `TsSplitter` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/splitter.html) for upstream reference.
