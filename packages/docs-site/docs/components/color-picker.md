---
page: TsColorPicker
title: 颜色选择
prev: /guide/quick-start
---

# 颜色选择 · TsColorPicker

> TypeScript-first implementation of Element Plus `TsColorPicker`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsColorPicker } from 'ts-element-ui'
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
  <TsColorPicker></TsColorPicker>
</template>

<script setup>
import { TsColorPicker } from 'ts-element-ui'

// 颜色选择 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `String` | '' | — |  |
| `showAlpha` | `Boolean` | false | — |  |
| `colorFormat` | `PropType<ColorFormat>` | 'hex' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `size` | `PropType<ColorPickerSize>` | 'default' | — |  |
| `popperClass` | `String` | '' | — |  |
| `predefine` | `Array as PropType<string[]>` | () => PRESET_COLORS | — |  |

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

This component implements the Element Plus `TsColorPicker` API. See the [Element Plus docs](https://element-plus.org/en-US/component/color-picker.html) for upstream reference.
