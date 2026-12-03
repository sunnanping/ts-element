---
page: TsMention
title: 提及
prev: /guide/quick-start
---

# 提及 · TsMention

> TypeScript-first implementation of Element Plus `TsMention`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsMention } from 'ts-element-ui'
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
  <TsMention></TsMention>
</template>

<script setup>
import { TsMention } from 'ts-element-ui'

// 提及 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `String` | '' | — |  |
| `options` | `Array as PropType<{ label: string; value: string }[]>` | () => [] | — |  |
| `trigger` | `String` | '@' | — |  |
| `placeholder` | `String` | '' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `clearable` | `Boolean` | true | — |  |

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

This component implements the Element Plus `TsMention` API. See the [Element Plus docs](https://element-plus.org/en-US/component/mention.html) for upstream reference.
