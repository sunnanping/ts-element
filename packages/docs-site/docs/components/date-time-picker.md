---
page: TsDateTimePicker
title: 日期时间
prev: /guide/quick-start
---

# 日期时间 · TsDateTimePicker

> TypeScript-first implementation of Element Plus `TsDateTimePicker`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsDateTimePicker } from 'ts-element-ui'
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
  <TsDateTimePicker></TsDateTimePicker>
</template>

<script setup>
import { TsDateTimePicker } from 'ts-element-ui'

// 日期时间 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | null | — | 绑定值 */ |
| `placeholder` | `String` | '请选择日期时间' | — | 占位符 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `clearable` | `Boolean` | true | — | 是否可清空 */ |
| `format` | `String` | 'YYYY-MM-DD HH:mm:ss' | — | 显示格式（占位） */ |
| `valueFormat` | `String` | '' | — | 提交值的格式（空则返回 Date） */ |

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

This component implements the Element Plus `TsDateTimePicker` API. See the [Element Plus docs](https://element-plus.org/en-US/component/date-time-picker.html) for upstream reference.
