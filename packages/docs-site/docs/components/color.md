---
page: TsColor
title: 颜色块
prev: /guide/quick-start
---

# 颜色块 · TsColor

> TypeScript-first implementation of Element Plus `TsColor`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsColor } from 'ts-element-ui'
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
  <TsColor></TsColor>
</template>

<script setup>
import { TsColor } from 'ts-element-ui'

// 颜色块 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `color` | `String` | '#ffffff' | — | HEX 颜色值 */ |
| `size` | `Number` | 48 | — | 色块尺寸 px */ |
| `showBorder` | `Boolean` | true | — | 是否展示边框 */ |
| `rounded` | `Boolean` | false | — | 是否圆角 */ |
| `colorFormat` | `PropType<ColorFormat>` | 'hex' | — | 颜色展示格式 */ |
| `showLabel` | `Boolean` | false | — | 是否展示颜色文案 */ |

## Emits

| Name | Description |
|------|-------------|
| `click` |  |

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

This component implements the Element Plus `TsColor` API. See the [Element Plus docs](https://element-plus.org/en-US/component/color.html) for upstream reference.
