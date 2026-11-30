---
page: TsDialog
title: 对话框
prev: /guide/quick-start
---

# 对话框 · TsDialog

> TypeScript-first implementation of Element Plus `TsDialog`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsDialog } from 'ts-element'
```

Or register globally:

```ts
import TSElement from 'ts-element'
app.use(TSElement)
```

## Basic Usage

:::demo
```vue
<template>
  <TsDialog></TsDialog>
</template>

<script setup>
import { TsDialog } from 'ts-element'

// 对话框 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `Boolean` | false | — |  |
| `title` | `String` | '' | — |  |
| `width` | `[String` | '50%' | — |  |
| `size` | `PropType<DialogSize>` | 'default' | — |  |
| `top` | `String` | '15vh' | — |  |
| `modal` | `Boolean` | true | — |  |
| `showClose` | `Boolean` | true | — |  |
| `closeOnClickModal` | `Boolean` | true | — |  |
| `closeOnPressEscape` | `Boolean` | true | — |  |
| `center` | `Boolean` | false | — |  |
| `alignCenter` | `Boolean` | false | — |  |
| `lockScroll` | `Boolean` | true | — |  |
| `appendToBody` | `Boolean` | false | — |  |
| `appendTo` | `PropType<string \| HTMLElement>` | '' | — |  |
| `beforeClose` | `Function as PropType<(done: () => void) => void \| Promise<void>>` | undefined | — |  |
| `draggable` | `Boolean` | false | — |  |
| `customClass` | `String` | '' | — |  |
| `fullscreen` | `Boolean` | false | — |  |
| `destroyOnClose` | `Boolean` | false | — |  |
| `modalClass` | `String` | '' | — |  |
| `closeIcon` | `[String` | '' | — |  |
| `zIndex` | `Number` | undefined | — |  |

## Emits

| Name | Description |
|------|-------------|
| `open` |  |
| `opened` |  |
| `close` |  |
| `closed` |  |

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

This component implements the Element Plus `TsDialog` API. See the [Element Plus docs](https://element-plus.org/en-US/component/dialog.html) for upstream reference.
