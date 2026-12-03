---
page: TsBacktop
title: 回到顶部
prev: /guide/quick-start
---

# 回到顶部 · TsBacktop

> TypeScript-first implementation of Element Plus `TsBacktop`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsBacktop } from 'ts-element-ui'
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
  <TsBacktop></TsBacktop>
</template>

<script setup>
import { TsBacktop } from 'ts-element-ui'

// 回到顶部 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `visibilityHeight` | `Number` | 200 | — |  |
| `right` | `String` | '40px' | — |  |
| `bottom` | `String` | '40px' | — |  |
| `zIndex` | `Number` | 2000 | — |  |
| `icon` | `String` | 'ts-icon-top' | — |  |
| `target` | `String` | '' | — |  |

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

This component implements the Element Plus `TsBacktop` API. See the [Element Plus docs](https://element-plus.org/en-US/component/backtop.html) for upstream reference.
