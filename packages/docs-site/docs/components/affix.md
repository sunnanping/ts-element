---
page: TsAffix
title: 固钉
prev: /guide/quick-start
---

# 固钉 · TsAffix

> TypeScript-first implementation of Element Plus `TsAffix`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsAffix } from 'ts-element-ui'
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
  <TsAffix></TsAffix>
</template>

<script setup>
import { TsAffix } from 'ts-element-ui'

// 固钉 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `offsetTop` | `Number` | 0 | — |  |
| `offsetBottom` | `Number as PropType<number \| undefined>` | undefined | — |  |
| `target` | `String` | '' | — |  |
| `zIndex` | `Number` | 100 | — |  |
| `boundsShape` | `[Object` | '' | — |  |
| `hideAnimation` | `String` | '' | — |  |
| `showAnimation` | `String` | '' | — |  |
| `class` | `[String` | '' | — |  |
| `style` | `[String` | '' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |
| `scroll` |  |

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

This component implements the Element Plus `TsAffix` API. See the [Element Plus docs](https://element-plus.org/en-US/component/affix.html) for upstream reference.
