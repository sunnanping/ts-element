---
page: TsTour
title: 漫游引导
prev: /guide/quick-start
---

# 漫游引导 · TsTour

> TypeScript-first implementation of Element Plus `TsTour`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTour } from 'ts-element-ui'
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
  <TsTour></TsTour>
</template>

<script setup>
import { TsTour } from 'ts-element-ui'

// 漫游引导 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `steps` | `Array as PropType<TourStep[]>` | () => [] | — |  |
| `current` | `Number` | 0 | — |  |
| `showMask` | `Boolean` | true | — |  |
| `duration` | `Number` | 300 | — |  |
| `zIndex` | `Number` | 2000 | — |  |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |
| `close` |  |
| `finish` |  |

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

This component implements the Element Plus `TsTour` API. See the [Element Plus docs](https://element-plus.org/en-US/component/tour.html) for upstream reference.
