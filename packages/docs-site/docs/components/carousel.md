---
page: TsCarouselItem
title: 轮播
prev: /guide/quick-start
---

# 轮播 · TsCarouselItem

> TypeScript-first implementation of Element Plus `TsCarouselItem`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsCarouselItem } from 'ts-element-ui'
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
  <TsCarouselItem></TsCarouselItem>
</template>

<script setup>
import { TsCarouselItem } from 'ts-element-ui'

// 轮播 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `height` | `String` | '300px' | — |  |
| `initialIndex` | `Number` | 0 | — |  |
| `loop` | `Boolean` | true | — |  |
| `autoplay` | `Boolean` | true | — |  |
| `interval` | `Number` | 3000 | — |  |
| `arrow` | `PropType<CarouselArrow>` | 'hover' | — |  |
| `indicatorPosition` | `PropType<CarouselIndicatorPosition>` | 'arrows' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |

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

This component implements the Element Plus `TsCarouselItem` API. See the [Element Plus docs](https://element-plus.org/en-US/component/carousel.html) for upstream reference.
