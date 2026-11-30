---
page: TsResult
title: 结果
prev: /guide/quick-start
---

# 结果 · TsResult

> TypeScript-first implementation of Element Plus `TsResult`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsResult } from 'ts-element'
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
  <TsResult></TsResult>
</template>

<script setup>
import { TsResult } from 'ts-element'

// 结果 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `icon` | `PropType<ResultIconType>` | 'info' | — |  |
| `title` | `String` | '' | — |  |
| `subTitle` | `String` | '' | — |  |
| `extra` | `String` | '' | — |  |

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

This component implements the Element Plus `TsResult` API. See the [Element Plus docs](https://element-plus.org/en-US/component/result.html) for upstream reference.
