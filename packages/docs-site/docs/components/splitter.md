---
page: TsSplitter
title: 分隔面板
prev: /guide/quick-start
---

# 分隔面板 · TsSplitter

> TypeScript-first implementation of Element Plus `TsSplitter`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsSplitter } from 'ts-element-ui'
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
  <TsSplitter></TsSplitter>
</template>

<script setup>
import { TsSplitter } from 'ts-element-ui'

// 分隔面板 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `layout` | `PropType<SplitterLayout>` | 'horizontal' | — |  |
| `collapseOnClickBar` | `Boolean` | false | — |  |
| `draggingNumberRange` | `Array as unknown as PropType<[number` | () => [0 | — |  |
| `barSize` | `Number` | 4 | — |  |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |
| `collapse` |  |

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

This component implements the Element Plus `TsSplitter` API. See the [Element Plus docs](https://element-plus.org/en-US/component/splitter.html) for upstream reference.
