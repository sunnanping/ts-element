---
page: TsBadge
title: 徽标
prev: /guide/quick-start
---

# 徽标 · TsBadge

> TypeScript-first implementation of Element Plus `TsBadge`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsBadge } from 'ts-element'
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
  <TsBadge></TsBadge>
</template>

<script setup>
import { TsBadge } from 'ts-element'

// 徽标 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `value` | `[String` | '' | — |  |
| `max` | `Number` | 99 | — |  |
| `isDot` | `Boolean` | false | — |  |
| `hidden` | `Boolean` | false | — |  |
| `type` | `PropType<BadgeType>` | 'danger' | — |  |
| `showZero` | `Boolean` | false | — |  |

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

This component implements the Element Plus `TsBadge` API. See the [Element Plus docs](https://element-plus.org/en-US/component/badge.html) for upstream reference.
