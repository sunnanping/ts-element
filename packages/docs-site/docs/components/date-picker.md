---
page: TsDatePicker
title: 日期选择
prev: /guide/quick-start
---

# 日期选择 · TsDatePicker

> TypeScript-first implementation of Element Plus `TsDatePicker`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsDatePicker } from 'ts-element-ui'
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
  <TsDatePicker></TsDatePicker>
</template>

<script setup>
import { TsDatePicker } from 'ts-element-ui'

// 日期选择 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | null | — |  |
| `type` | `PropType<DatePickerType>` | 'date' | — |  |
| `placeholder` | `String` | '请选择日期' | — |  |
| `startPlaceholder` | `String` | '开始日期' | — |  |
| `endPlaceholder` | `String` | '结束日期' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `clearable` | `Boolean` | true | — |  |
| `valueFormat` | `String` | '' | — |  |
| `shortcuts` | `Array as PropType<DatePickerShortcut[]>` | () => [] | — |  |
| `popperClass` | `String` | '' | — |  |
| `size` | `PropType<'large' \| 'default' \| 'small'>` | 'default' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |
| `visibleChange` |  |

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

This component implements the Element Plus `TsDatePicker` API. See the [Element Plus docs](https://element-plus.org/en-US/component/date-picker.html) for upstream reference.
