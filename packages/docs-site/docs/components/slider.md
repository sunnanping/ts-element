---
page: TsSlider
title: 滑块
prev: /guide/quick-start
---

# 滑块 · TsSlider

> TypeScript-first implementation of Element Plus `TsSlider`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsSlider } from 'ts-element-ui'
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
  <TsSlider></TsSlider>
</template>

<script setup>
import { TsSlider } from 'ts-element-ui'

// 滑块 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[Number` | 0 | — | 绑定值 */ |
| `min` | `Number` | 0 | — | 最小值 */ |
| `max` | `Number` | 100 | — | 最大值 */ |
| `step` | `Number` | 1 | — | 步长 */ |
| `range` | `Boolean` | false | — | 是否为范围选择 */ |
| `showInput` | `Boolean` | false | — | 是否显示输入框 */ |
| `showStops` | `Boolean` | false | — | 是否显示间断点 */ |
| `marks` | `Object as PropType<SliderMarks>` | () => ({}) | — | 标记 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `tooltipVisible` | `Boolean` | undefined | — | 是否显示 tooltip */ |
| `placement` | `PropType<'top' \| 'bottom'>` | 'top' | — | tooltip 位置 */ |
| `class` | `[String` | '' | — | 自定义类名 */ |

## Emits

| Name | Description |
|------|-------------|
| `input` |  |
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

This component implements the Element Plus `TsSlider` API. See the [Element Plus docs](https://element-plus.org/en-US/component/slider.html) for upstream reference.
