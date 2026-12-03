---
page: TsPopconfirm
title: 弹出确认
prev: /guide/quick-start
---

# 弹出确认 · TsPopconfirm

> TypeScript 原生实现 of Element Plus `TsPopconfirm`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsPopconfirm } from 'ts-element-ui'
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
  <TsPopconfirm></TsPopconfirm>
</template>

<script setup>
import { TsPopconfirm } from 'ts-element-ui'

// 弹出确认 — replace with real props for your use case
</script>
```
:::

## 属性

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

## 事件

| Name | Description |
|------|-------------|
| `confirm` |  |
| `cancel` |  |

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

本组件实现了 Element Plus 的 `TsPopconfirm` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/popconfirm.html) for upstream reference.
