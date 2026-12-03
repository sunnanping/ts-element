---
page: TsScrollbar
title: 滚动条
prev: /guide/quick-start
---

# 滚动条 · TsScrollbar

> TypeScript-first implementation of Element Plus `TsScrollbar`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsScrollbar } from 'ts-element-ui'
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
  <TsScrollbar></TsScrollbar>
</template>

<script setup>
import { TsScrollbar } from 'ts-element-ui'

// 滚动条 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `height` | `[String` | undefined | — |  |
| `maxHeight` | `[String` | undefined | — |  |
| `native` | `Boolean` | false | — |  |
| `wrapStyle` | `[String` | '' | — |  |
| `noresize` | `Boolean` | false | — |  |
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

This component implements the Element Plus `TsScrollbar` API. See the [Element Plus docs](https://element-plus.org/en-US/component/scrollbar.html) for upstream reference.
