---
page: TsContainer
title: 栅格
prev: /guide/quick-start
---

# 栅格 · TsContainer

> TypeScript-first implementation of Element Plus `TsContainer`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsContainer } from 'ts-element-ui'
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
  <TsContainer></TsContainer>
</template>

<script setup>
import { TsContainer } from 'ts-element-ui'

// 栅格 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `gutter` | `Number` | 0 | — |  |
| `justify` | `PropType<'start' \| 'end' \| 'center' \| 'space-around' \| 'space-between'>` | 'start' | — |  |
| `align` | `PropType<'top' \| 'middle' \| 'bottom'>` | 'top' | — |  |
| `tag` | `String` | 'div' | — |  |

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

This component implements the Element Plus `TsContainer` API. See the [Element Plus docs](https://element-plus.org/en-US/component/grid.html) for upstream reference.
