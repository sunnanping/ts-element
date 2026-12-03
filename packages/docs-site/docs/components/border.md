---
page: TsBorder
title: 边框
prev: /guide/quick-start
---

# 边框 · TsBorder

> TypeScript-first implementation of Element Plus `TsBorder`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsBorder } from 'ts-element-ui'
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
  <TsBorder></TsBorder>
</template>

<script setup>
import { TsBorder } from 'ts-element-ui'

// 边框 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `direction` | `PropType<BorderDirection>` | 'all' | — | 边框方向 */ |
| `lineStyle` | `PropType<BorderLineStyle>` | 'solid' | — | 线条风格 */ |
| `width` | `Number` | 1 | — | 线条宽度 px */ |
| `color` | `String` | '#e4e7ed' | — | 线条颜色 */ |
| `show` | `Boolean` | true | — | 控制显隐（v-model:show） */ |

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

This component implements the Element Plus `TsBorder` API. See the [Element Plus docs](https://element-plus.org/en-US/component/border.html) for upstream reference.
