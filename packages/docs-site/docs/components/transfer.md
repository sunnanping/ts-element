---
page: TsTransfer
title: 穿梭框
prev: /guide/quick-start
---

# 穿梭框 · TsTransfer

> TypeScript-first implementation of Element Plus `TsTransfer`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsTransfer } from 'ts-element-ui'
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
  <TsTransfer></TsTransfer>
</template>

<script setup>
import { TsTransfer } from 'ts-element-ui'

// 穿梭框 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `data` | `Array as PropType<TransferItem[]>` | () => [] | — |  |
| `titles` | `Array as PropType<string[]>` | () => ['列表1' | — |  |
| `filterable` | `Boolean` | false | — |  |
| `filterPlaceholder` | `String` | '请输入搜索内容' | — |  |
| `filterMethod` | `Function as PropType<(query: string` | undefined | — |  |
| `targetOrder` | `PropType<TransferTargetOrder>` | 'original' | — |  |
| `leftDefaultChecked` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |
| `rightDefaultChecked` | `Array as PropType<(string \| number)[]>` | () => [] | — |  |

## Emits

| Name | Description |
|------|-------------|
| `value` |  |
| `change` |  |
| `value` |  |
| `leftCheckChange` |  |
| `keys` |  |
| `checkedKeys` |  |
| `rightCheckChange` |  |
| `keys` |  |
| `checkedKeys` |  |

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

This component implements the Element Plus `TsTransfer` API. See the [Element Plus docs](https://element-plus.org/en-US/component/transfer.html) for upstream reference.
