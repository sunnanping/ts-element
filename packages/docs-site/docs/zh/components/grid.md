---
page: TsContainer
title: 栅格
prev: /guide/quick-start
---

# 栅格 · TsContainer

> TypeScript 原生实现 of Element Plus `TsContainer`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsContainer } from 'ts-element-ui'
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
  <TsContainer></TsContainer>
</template>

<script setup>
import { TsContainer } from 'ts-element-ui'

// 栅格 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `gutter` | `Number` | 0 | — |  |
| `justify` | `PropType<'start' \| 'end' \| 'center' \| 'space-around' \| 'space-between'>` | 'start' | — |  |
| `align` | `PropType<'top' \| 'middle' \| 'bottom'>` | 'top' | — |  |
| `tag` | `String` | 'div' | — |  |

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

本组件实现了 Element Plus 的 `TsContainer` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/grid.html) for upstream reference.
