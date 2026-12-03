---
page: TsCarouselItem
title: 轮播
prev: /guide/quick-start
---

# 轮播 · TsCarouselItem

> TypeScript 原生实现 of Element Plus `TsCarouselItem`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsCarouselItem } from 'ts-element-ui'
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
  <TsCarouselItem></TsCarouselItem>
</template>

<script setup>
import { TsCarouselItem } from 'ts-element-ui'

// 轮播 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `height` | `String` | '300px' | — |  |
| `initialIndex` | `Number` | 0 | — |  |
| `loop` | `Boolean` | true | — |  |
| `autoplay` | `Boolean` | true | — |  |
| `interval` | `Number` | 3000 | — |  |
| `arrow` | `PropType<CarouselArrow>` | 'hover' | — |  |
| `indicatorPosition` | `PropType<CarouselIndicatorPosition>` | 'arrows' | — |  |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |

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

本组件实现了 Element Plus 的 `TsCarouselItem` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/carousel.html) for upstream reference.
