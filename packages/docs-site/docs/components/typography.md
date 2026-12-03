---
page: TsTypography
title: 排版
prev: /guide/quick-start
---

# 排版 · TsTypography

> TypeScript-first implementation of Element Plus `TsTypography`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTypography } from 'ts-element-ui'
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
  <TsTypography></TsTypography>
</template>

<script setup>
import { TsTypography } from 'ts-element-ui'

// 排版 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `direction` | `PropType<'horizontal' \| 'vertical'>` | 'vertical' | — |  |
| `size` | `PropType<TypographySize>` | 'default' | — |  |
| `type` | `PropType<TypographyType>` | '' | — |  |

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

This component implements the Element Plus `TsTypography` API. See the [Element Plus docs](https://element-plus.org/en-US/component/typography.html) for upstream reference.
