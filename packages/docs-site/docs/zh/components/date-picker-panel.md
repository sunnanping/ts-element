---
page: TsDatePickerPanel
title: 日期面板
prev: /guide/quick-start
---

# 日期面板 · TsDatePickerPanel

> TypeScript 原生实现 of Element Plus `TsDatePickerPanel`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsDatePickerPanel } from 'ts-element-ui'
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
  <TsDatePickerPanel></TsDatePickerPanel>
</template>

<script setup>
import { TsDatePickerPanel } from 'ts-element-ui'

// 日期面板 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[Date` | () => formatDate(new Date() | — | 当前选中值 */ |
| `mode` | `PropType<DatePickerPanelMode>` | 'date' | — | 选择面板模式 */ |
| `disabledDate` | `Function as PropType<(date: Date) => boolean>` | undefined | — | 禁用日期函数 */ |
| `firstDayOfWeek` | `Number as PropType<0 \| 1>` | 0 | — | 周起始日 0=Sun 1=Mon */ |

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

本组件实现了 Element Plus 的 `TsDatePickerPanel` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/date-picker-panel.html) for upstream reference.
