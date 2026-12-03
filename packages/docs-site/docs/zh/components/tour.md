---
page: TsTour
title: 漫游引导
prev: /guide/quick-start
---

# 漫游引导 · TsTour

> TypeScript 原生实现 of Element Plus `TsTour`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsTour } from 'ts-element-ui'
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
  <TsTour></TsTour>
</template>

<script setup>
import { TsTour } from 'ts-element-ui'

// 漫游引导 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `steps` | `Array as PropType<TourStep[]>` | () => [] | — |  |
| `current` | `Number` | 0 | — |  |
| `showMask` | `Boolean` | true | — |  |
| `duration` | `Number` | 300 | — |  |
| `zIndex` | `Number` | 2000 | — |  |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |
| `close` |  |
| `finish` |  |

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

本组件实现了 Element Plus 的 `TsTour` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/tour.html) for upstream reference.
