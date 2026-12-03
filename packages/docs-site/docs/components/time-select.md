---
page: TsTimeSelect
title: 时间步进
prev: /guide/quick-start
---

# 时间步进 · TsTimeSelect

> TypeScript-first implementation of Element Plus `TsTimeSelect`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTimeSelect } from 'ts-element-ui'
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
  <TsTimeSelect></TsTimeSelect>
</template>

<script setup>
import { TsTimeSelect } from 'ts-element-ui'

// 时间步进 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `PropType<string \| null>` | null | — | 绑定值，格式 HH:mm */ |
| `start` | `String` | '09:00' | — | 起始时间 HH:mm */ |
| `step` | `String` | '00:30' | — | 步进 HH:mm */ |
| `end` | `String` | '18:00' | — | 结束时间 HH:mm */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `clearable` | `Boolean` | true | — | 是否可清空 */ |
| `placeholder` | `String` | '请选择时间' | — | 占位符 */ |
| `editable` | `Boolean` | true | — | 是否可编辑输入 */ |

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

This component implements the Element Plus `TsTimeSelect` API. See the [Element Plus docs](https://element-plus.org/en-US/component/time-select.html) for upstream reference.
