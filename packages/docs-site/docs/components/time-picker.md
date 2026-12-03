---
page: TsTimePicker
title: 时间选择
prev: /guide/quick-start
---

# 时间选择 · TsTimePicker

> TypeScript-first implementation of Element Plus `TsTimePicker`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTimePicker } from 'ts-element-ui'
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
  <TsTimePicker></TsTimePicker>
</template>

<script setup>
import { TsTimePicker } from 'ts-element-ui'

// 时间选择 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | '' | — | 绑定值（HH:mm:ss 或 Date） */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `clearable` | `Boolean` | true | — | 是否可清空 */ |
| `placeholder` | `String` | '选择时间' | — | 占位符 */ |
| `format` | `String` | 'HH:mm:ss' | — | 时间格式 */ |
| `valueFormat` | `String` | 'HH:mm:ss' | — | 值格式 */ |
| `range` | `Boolean` | false | — | 是否范围选择 */ |
| `startPlaceholder` | `String` | '开始时间' | — | 范围开始占位符 */ |
| `endPlaceholder` | `String` | '结束时间' | — | 范围结束占位符 */ |
| `step` | `Number` | 1 | — | 步长（秒） */ |
| `class` | `[String` | '' | — | 自定义类名 */ |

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

This component implements the Element Plus `TsTimePicker` API. See the [Element Plus docs](https://element-plus.org/en-US/component/time-picker.html) for upstream reference.
