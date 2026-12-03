---
page: TsResizeObserver
title: 尺寸观察
prev: /guide/quick-start
---

# 尺寸观察 · TsResizeObserver

> TypeScript-first implementation of Element Plus `TsResizeObserver`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsResizeObserver } from 'ts-element-ui'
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
  <TsResizeObserver></TsResizeObserver>
</template>

<script setup>
import { TsResizeObserver } from 'ts-element-ui'

// 尺寸观察 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `onResize` | `Function as PropType<(entry: ResizeObserverEntry) => void>` | — | ✅ | 尺寸变化回调 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `box` | `PropType<'border-box' \| 'content-box' \| 'device-pixel-content-box'>` | 'content-box' | — | ResizeObserver options */ |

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

This component implements the Element Plus `TsResizeObserver` API. See the [Element Plus docs](https://element-plus.org/en-US/component/resize-observer.html) for upstream reference.
