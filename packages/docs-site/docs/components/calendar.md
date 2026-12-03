---
page: TsCalendar
title: 日历
prev: /guide/quick-start
---

# 日历 · TsCalendar

> TypeScript-first implementation of Element Plus `TsCalendar`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsCalendar } from 'ts-element-ui'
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
  <TsCalendar></TsCalendar>
</template>

<script setup>
import { TsCalendar } from 'ts-element-ui'

// 日历 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `PropType<string>` | () => formatDate(new Date() | — |  |
| `range` | `Array as unknown as PropType<[string` | null | — |  |
| `firstDayOfWeek` | `Number as PropType<CalendarFirstDay>` | 0 | — |  |
| `disabledDate` | `Function as PropType<(date: Date) => boolean>` | undefined | — |  |

## Emits

| Name | Description |
|------|-------------|
| `select` |  |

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

This component implements the Element Plus `TsCalendar` API. See the [Element Plus docs](https://element-plus.org/en-US/component/calendar.html) for upstream reference.
