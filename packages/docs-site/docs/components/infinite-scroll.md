---
page: TsInfiniteScroll
title: 无限滚动
prev: /guide/quick-start
---

# 无限滚动 · TsInfiniteScroll

> TypeScript-first implementation of Element Plus `TsInfiniteScroll`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsInfiniteScroll } from 'ts-element-ui'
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
  <TsInfiniteScroll></TsInfiniteScroll>
</template>

<script setup>
import { TsInfiniteScroll } from 'ts-element-ui'

// 无限滚动 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `loadMore` | `Function as PropType<() => void>` | — | ✅ | 加载更多函数 */ |
| `distance` | `Number` | 50 | — | 触发距离 px */ |
| `useCapture` | `Boolean` | false | — | 是否使用 capture */ |
| `enabled` | `Boolean` | true | — | 是否启用 */ |
| `complete` | `Boolean` | false | — | 是否已全部加载完 */ |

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

This component implements the Element Plus `TsInfiniteScroll` API. See the [Element Plus docs](https://element-plus.org/en-US/component/infinite-scroll.html) for upstream reference.
