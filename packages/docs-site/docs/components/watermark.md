---
page: TsWatermark
title: 水印
prev: /guide/quick-start
---

# 水印 · TsWatermark

> TypeScript-first implementation of Element Plus `TsWatermark`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsWatermark } from 'ts-element-ui'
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
  <TsWatermark></TsWatermark>
</template>

<script setup>
import { TsWatermark } from 'ts-element-ui'

// 水印 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `content` | `[String` | 'TSElement' | — |  |
| `width` | `Number` | 120 | — |  |
| `height` | `Number` | 64 | — |  |
| `rotate` | `Number` | -22 | — |  |
| `zIndex` | `Number` | 9 | — |  |
| `image` | `String` | '' | — |  |
| `font` | `Object as PropType<WatermarkFont>` | () => ({}) | — |  |
| `gap` | `Array as unknown as PropType<[number` | () => [100 | — |  |
| `offset` | `Array as unknown as PropType<[number` | () => [0 | — |  |
| `global` | `Boolean` | false | — |  |
| `fullscreen` | `Boolean` | false | — |  |
| `class` | `[String` | '' | — |  |
| `style` | `[String` | '' | — |  |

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

This component implements the Element Plus `TsWatermark` API. See the [Element Plus docs](https://element-plus.org/en-US/component/watermark.html) for upstream reference.
