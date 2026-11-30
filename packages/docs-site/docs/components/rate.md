---
page: TsRate
title: 评分
prev: /guide/quick-start
---

# 评分 · TsRate

> TypeScript-first implementation of Element Plus `TsRate`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsRate } from 'ts-element'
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
  <TsRate></TsRate>
</template>

<script setup>
import { TsRate } from 'ts-element'

// 评分 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Number` | 0 | — |  |
| `count` | `Number` | 5 | — |  |
| `allowHalf` | `Boolean` | false | — |  |
| `disabled` | `Boolean` | false | — |  |
| `readonly` | `Boolean` | false | — |  |
| `size` | `PropType<RateSize>` | 'default' | — |  |
| `color` | `String` | '' | — |  |
| `voidColor` | `String` | '' | — |  |
| `disabledVoidColor` | `String` | '' | — |  |
| `texts` | `Array as PropType<string[]>` | () => [] | — |  |
| `showText` | `Boolean` | false | — |  |
| `showScore` | `Boolean` | false | — |  |
| `scoreTemplate` | `String` | '{value}' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |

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

This component implements the Element Plus `TsRate` API. See the [Element Plus docs](https://element-plus.org/en-US/component/rate.html) for upstream reference.
