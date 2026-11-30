---
page: TsCollapse
title: collapse
prev: /guide/quick-start
---

# collapse · TsCollapse

> TypeScript-first implementation of Element Plus `TsCollapse`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsCollapse } from 'ts-element'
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
  <TsCollapse></TsCollapse>
</template>

<script setup>
import { TsCollapse } from 'ts-element'

// collapse — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `accordion` | `Boolean` | false | — |  |
| `border` | `Boolean` | true | — |  |

## Emits

| Name | Description |
|------|-------------|
| `value` |  |
| `change` |  |
| `value` |  |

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

This component implements the Element Plus `TsCollapse` API. See the [Element Plus docs](https://element-plus.org/en-US/component/collapse.html) for upstream reference.
