---
page: TsEmpty
title: 空状态
prev: /guide/quick-start
---

# 空状态 · TsEmpty

> TypeScript-first implementation of Element Plus `TsEmpty`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsEmpty } from 'ts-element'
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
  <TsEmpty></TsEmpty>
</template>

<script setup>
import { TsEmpty } from 'ts-element'

// 空状态 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `description` | `String` | '暂无数据' | — |  |
| `image` | `[String` | 'default' | — |  |
| `imageSize` | `[Number` | undefined | — |  |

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

This component implements the Element Plus `TsEmpty` API. See the [Element Plus docs](https://element-plus.org/en-US/component/empty.html) for upstream reference.
