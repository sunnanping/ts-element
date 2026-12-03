---
page: TsAnchor
title: 锚点
prev: /guide/quick-start
---

# 锚点 · TsAnchor

> TypeScript-first implementation of Element Plus `TsAnchor`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsAnchor } from 'ts-element-ui'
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
  <TsAnchor></TsAnchor>
</template>

<script setup>
import { TsAnchor } from 'ts-element-ui'

// 锚点 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `container` | `String` | '' | — |  |
| `offset` | `Number` | 0 | — |  |
| `boundsShape` | `[Object` | '' | — |  |
| `showAnimation` | `String` | '' | — |  |
| `hashNavigation` | `Boolean` | false | — |  |
| `scrollContainer` | `String` | '' | — |  |
| `class` | `[String` | '' | — |  |
| `style` | `[String` | '' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |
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

This component implements the Element Plus `TsAnchor` API. See the [Element Plus docs](https://element-plus.org/en-US/component/anchor.html) for upstream reference.
