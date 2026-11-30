---
page: TsStatistic
title: 统计数值
prev: /guide/quick-start
---

# 统计数值 · TsStatistic

> TypeScript-first implementation of Element Plus `TsStatistic`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsStatistic } from 'ts-element'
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
  <TsStatistic></TsStatistic>
</template>

<script setup>
import { TsStatistic } from 'ts-element'

// 统计数值 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `title` | `String` | '' | — | 标题 */ |
| `value` | `[Number` | 0 | — | 数值 */ |
| `prefix` | `String` | '' | — | 前缀 */ |
| `suffix` | `String` | '' | — | 后缀 */ |
| `precision` | `Number` | undefined | — | 精度（小数位数），undefined 则不强制 */ |
| `groupSeparator` | `String` | ' | — | 千分位分隔符 */ |
| `decimalSeparator` | `String` | '.' | — | 小数分隔符 */ |
| `contentStyle` | `[String` | '' | — | 内容样式 */ |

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

This component implements the Element Plus `TsStatistic` API. See the [Element Plus docs](https://element-plus.org/en-US/component/statistic.html) for upstream reference.
