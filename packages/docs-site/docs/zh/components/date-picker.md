---
page: TsDatePicker
title: 日期选择
prev: /guide/quick-start
---

# 日期选择 · TsDatePicker

> TypeScript 原生实现 of Element Plus `TsDatePicker`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsDatePicker } from 'ts-element-ui'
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
  <TsDatePicker></TsDatePicker>
</template>

<script setup>
import { TsDatePicker } from 'ts-element-ui'

// 日期选择 — replace with real props for your use case
</script>
```
:::

## 属性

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

## 事件

| Name | Description |
|------|-------------|
| `change` |  |
| `visibleChange` |  |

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

本组件实现了 Element Plus 的 `TsDatePicker` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/date-picker.html) for upstream reference.
