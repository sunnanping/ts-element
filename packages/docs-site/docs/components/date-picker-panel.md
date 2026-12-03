---
page: TsDatePickerPanel
title: 日期面板
prev: /guide/quick-start
---

# 日期面板 · TsDatePickerPanel

> TypeScript-first implementation of Element Plus `TsDatePickerPanel`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsDatePickerPanel } from 'ts-element-ui'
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
  <TsDatePickerPanel></TsDatePickerPanel>
</template>

<script setup>
import { TsDatePickerPanel } from 'ts-element-ui'

// 日期面板 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[Date` | () => formatDate(new Date() | — | 当前选中值 */ |
| `mode` | `PropType<DatePickerPanelMode>` | 'date' | — | 选择面板模式 */ |
| `disabledDate` | `Function as PropType<(date: Date) => boolean>` | undefined | — | 禁用日期函数 */ |
| `firstDayOfWeek` | `Number as PropType<0 \| 1>` | 0 | — | 周起始日 0=Sun 1=Mon */ |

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

This component implements the Element Plus `TsDatePickerPanel` API. See the [Element Plus docs](https://element-plus.org/en-US/component/date-picker-panel.html) for upstream reference.
