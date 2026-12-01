---
page: TsSkeleton
title: 骨架屏
prev: /guide/quick-start
---

# 骨架屏 · TsSkeleton

> TypeScript 原生实现 of Element Plus `TsSkeleton`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsSkeleton } from 'ts-element'
```

Or register globally:

```ts
import TSElement from 'ts-element'
app.use(TSElement)
```

## 基础用法

:::demo
```vue
<template>
  <TsSkeleton></TsSkeleton>
</template>

<script setup>
import { TsSkeleton } from 'ts-element'

// 骨架屏 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `loading` | `Boolean` | true | — |  |
| `animated` | `Boolean` | true | — |  |
| `rows` | `Number` | 3 | — |  |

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

本组件实现了 Element Plus 的 `TsSkeleton` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/skeleton.html) for upstream reference.
