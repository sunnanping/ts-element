---
page: TsInputOTP
title: 验证码输入
prev: /guide/quick-start
---

# 验证码输入 · TsInputOTP

> TypeScript 原生实现 of Element Plus `TsInputOTP`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsInputOTP } from 'ts-element-ui'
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
  <TsInputOTP></TsInputOTP>
</template>

<script setup>
import { TsInputOTP } from 'ts-element-ui'

// 验证码输入 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `String` | '' | — |  |
| `length` | `Number` | 4 | — |  |
| `type` | `PropType<'text' \| 'password' \| 'number'>` | 'text' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `placeholder` | `String` | '' | — |  |
| `separated` | `Boolean` | false | — |  |

## 事件

*暂无事件.*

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

本组件实现了 Element Plus 的 `TsInputOTP` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/input-otp.html) for upstream reference.
