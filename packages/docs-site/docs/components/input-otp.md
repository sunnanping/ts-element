---
page: TsInputOTP
title: 验证码输入
prev: /guide/quick-start
---

# 验证码输入 · TsInputOTP

> TypeScript-first implementation of Element Plus `TsInputOTP`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsInputOTP } from 'ts-element-ui'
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
  <TsInputOTP></TsInputOTP>
</template>

<script setup>
import { TsInputOTP } from 'ts-element-ui'

// 验证码输入 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `String` | '' | — |  |
| `length` | `Number` | 4 | — |  |
| `type` | `PropType<'text' \| 'password' \| 'number'>` | 'text' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `placeholder` | `String` | '' | — |  |
| `separated` | `Boolean` | false | — |  |

## Emits

*No emits available.*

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

This component implements the Element Plus `TsInputOTP` API. See the [Element Plus docs](https://element-plus.org/en-US/component/input-otp.html) for upstream reference.
