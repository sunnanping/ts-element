---
page: TsDateTimePicker
title: 日期时间
prev: /guide/quick-start
---

# 日期时间 · TsDateTimePicker

> TypeScript 原生实现 of Element Plus `TsDateTimePicker`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsDateTimePicker } from 'ts-element-ui'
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
  <TsDateTimePicker></TsDateTimePicker>
</template>

<script setup>
import { TsDateTimePicker } from 'ts-element-ui'

// 日期时间 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[String` | null | — | 绑定值 */ |
| `placeholder` | `String` | '请选择日期时间' | — | 占位符 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `clearable` | `Boolean` | true | — | 是否可清空 */ |
| `format` | `String` | 'YYYY-MM-DD HH:mm:ss' | — | 显示格式（占位） */ |
| `valueFormat` | `String` | '' | — | 提交值的格式（空则返回 Date） */ |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |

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

本组件实现了 Element Plus 的 `TsDateTimePicker` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/date-time-picker.html) for upstream reference.
