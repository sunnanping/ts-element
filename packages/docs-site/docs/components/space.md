---
page: TsSpace
title: 间距
prev: /guide/quick-start
---

# 间距 · TsSpace

> TypeScript-first implementation of Element Plus `TsSpace`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsSpace } from 'ts-element'
```

Or register globally:

```ts
import TSElement from 'ts-element'
app.use(TSElement)
```

## Basic Usage

:::demo
```vue
<template>
  <TsSpace></TsSpace>
</template>

<script setup>
import { TsSpace } from 'ts-element'

// 间距 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `direction` | `PropType<SpaceDirection>` | 'horizontal' | — |  |
| `size` | `[String` | 'default' | — |  |
| `wrap` | `Boolean` | false | — |  |
| `alignment` | `PropType<SpaceAlignment>` | 'center' | — |  |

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

This component implements the Element Plus `TsSpace` API. See the [Element Plus docs](https://element-plus.org/en-US/component/space.html) for upstream reference.
