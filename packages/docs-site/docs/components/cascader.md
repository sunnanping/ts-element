---
page: TsCascader
title: 级联选择
prev: /guide/quick-start
---

# 级联选择 · TsCascader

> TypeScript-first implementation of Element Plus `TsCascader`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsCascader } from 'ts-element-ui'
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
  <TsCascader></TsCascader>
</template>

<script setup>
import { TsCascader } from 'ts-element-ui'

// 级联选择 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[Array` | null | — |  |
| `options` | `Array as PropType<CascaderOption[]>` | () => [] | — |  |
| `props` | `Object as PropType<CascaderPropsConfig>` | () => ({ label: 'label' | — |  |
| `placeholder` | `String` | '请选择' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `clearable` | `Boolean` | false | — |  |
| `filterable` | `Boolean` | false | — |  |
| `checkStrictly` | `Boolean` | false | — |  |
| `emitPath` | `Boolean` | true | — |  |
| `separator` | `String` | ' / ' | — |  |
| `size` | `PropType<CascaderSize>` | 'default' | — |  |
| `showAllLevels` | `Boolean` | true | — |  |

## Emits

| Name | Description |
|------|-------------|
| `change` |  |
| `visibleChange` |  |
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

This component implements the Element Plus `TsCascader` API. See the [Element Plus docs](https://element-plus.org/en-US/component/cascader.html) for upstream reference.
