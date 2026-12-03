---
page: TsSelectV2
title: select-v2
prev: /guide/quick-start
---

# select-v2 · TsSelectV2

> TypeScript-first implementation of Element Plus `TsSelectV2`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsSelectV2 } from 'ts-element-ui'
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
  <TsSelectV2></TsSelectV2>
</template>

<script setup>
import { TsSelectV2 } from 'ts-element-ui'

// select-v2 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `height` | `Number` | 274 | — | 下拉面板高度（px） */ |
| `itemHeight` | `Number` | 34 | — | 每项高度（px） */ |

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

This component implements the Element Plus `TsSelectV2` API. See the [Element Plus docs](https://element-plus.org/en-US/component/select-v2.html) for upstream reference.
