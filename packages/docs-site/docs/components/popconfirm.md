---
page: TsPopconfirm
title: 弹出确认
prev: /guide/quick-start
---

# 弹出确认 · TsPopconfirm

> TypeScript-first implementation of Element Plus `TsPopconfirm`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsPopconfirm } from 'ts-element-ui'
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
  <TsPopconfirm></TsPopconfirm>
</template>

<script setup>
import { TsPopconfirm } from 'ts-element-ui'

// 弹出确认 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `title` | `String` | '确定操作吗?' | — | 确认框标题 */ |
| `confirmText` | `String` | '确定' | — | 确认按钮文字 */ |
| `cancelText` | `String` | '取消' | — | 取消按钮文字 */ |
| `confirmButtonType` | `PropType<PopconfirmButtonType>` | 'primary' | — | 确认按钮类型 */ |
| `cancelButtonType` | `PropType<PopconfirmButtonType>` | 'default' | — | 取消按钮类型 */ |
| `icon` | `[String` | '' | — | 自定义图标 */ |
| `iconColor` | `String` | '' | — | 图标颜色 */ |
| `hideIcon` | `Boolean` | false | — | 是否隐藏图标 */ |
| `placement` | `PropType<PopconfirmPlacement>` | 'top' | — | 弹出位置 */ |
| `trigger` | `PropType<'hover' \| 'click' \| 'focus'>` | 'click' | — | 触发方式 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `showArrow` | `Boolean` | true | — | 是否显示箭头 */ |
| `offset` | `Number` | 6 | — | 偏移量 */ |

## Emits

| Name | Description |
|------|-------------|
| `confirm` |  |
| `cancel` |  |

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

This component implements the Element Plus `TsPopconfirm` API. See the [Element Plus docs](https://element-plus.org/en-US/component/popconfirm.html) for upstream reference.
