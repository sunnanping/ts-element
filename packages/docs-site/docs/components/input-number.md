---
page: TsInputNumber
title: 数字输入
prev: /guide/quick-start
---

# 数字输入 · TsInputNumber

> TypeScript-first implementation of Element Plus `TsInputNumber`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsInputNumber } from 'ts-element-ui'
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
  <TsInputNumber></TsInputNumber>
</template>

<script setup>
import { TsInputNumber } from 'ts-element-ui'

// 数字输入 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Number as PropType<number \| undefined>` | undefined | — |  |
| `min` | `Number` | -Infinity | — |  |
| `max` | `Number` | Infinity | — |  |
| `step` | `Number` | 1 | — |  |
| `stepStrictly` | `Boolean` | false | — |  |
| `precision` | `Number` | undefined | — |  |
| `disabled` | `Boolean` | false | — |  |
| `controls` | `Boolean` | true | — |  |
| `controlsPosition` | `PropType<InputNumberControlsPosition>` | 'default' | — |  |
| `size` | `PropType<InputNumberSize>` | 'default' | — |  |
| `placeholder` | `String` | '' | — |  |
| `readonly` | `Boolean` | false | — |  |
| `name` | `String` | '' | — |  |
| `maxlength` | `[Number` | undefined | — |  |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |
| `blur` |  |
| `focus` |  |
| `input` |  |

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

This component implements the Element Plus `TsInputNumber` API. See the [Element Plus docs](https://element-plus.org/en-US/component/input-number.html) for upstream reference.
