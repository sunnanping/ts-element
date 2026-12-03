---
page: TsCalendar
title: 日历
prev: /guide/quick-start
---

# 日历 · TsCalendar

> TypeScript 原生实现 of Element Plus `TsCalendar`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsCalendar } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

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

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `PropType<string>` | () => formatDate(new Date() | — |  |
| `range` | `Array as unknown as PropType<[string` | null | — |  |
| `firstDayOfWeek` | `Number as PropType<CalendarFirstDay>` | 0 | — |  |
| `disabledDate` | `Function as PropType<(date: Date) => boolean>` | undefined | — |  |

## 事件

| Name | Description |
|------|-------------|
| `select` |  |

## 插槽

| Name | Description |
|------|-------------|
| `default` | Default content slot |

## 样式定制

All components use CSS variables for theming. Override via:

```css
:root { --ts-color-primary: #3b82f6; }
html.dark { --ts-color-primary: #60a5fa; }
```

## API 兼容性

本组件实现了 Element Plus 的 `TsCalendar` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/calendar.html) for upstream reference.
