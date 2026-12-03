---
page: TsForm
title: 表单
prev: /guide/quick-start
---

# 表单 · TsForm

> TypeScript-first implementation of Element Plus `TsForm`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsForm } from 'ts-element-ui'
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
  <TsForm></TsForm>
</template>

<script setup>
import { TsForm } from 'ts-element-ui'

// 表单 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `model` | `Object as PropType<Record<string` | () => ({}) | — |  |
| `rules` | `Object as PropType<Record<string` | () => ({}) | — |  |
| `labelWidth` | `[String` | '' | — |  |
| `labelPosition` | `PropType<FormLabelPosition>` | 'right' | — |  |
| `labelSuffix` | `String` | ':' | — |  |
| `inline` | `Boolean` | false | — |  |
| `inlineMessage` | `Boolean` | false | — |  |
| `showMessage` | `Boolean` | true | — |  |
| `size` | `PropType<FormSize>` | 'default' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `requireAsteriskPosition` | `PropType<'left' \| 'right'>` | 'left' | — |  |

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

This component implements the Element Plus `TsForm` API. See the [Element Plus docs](https://element-plus.org/en-US/component/form.html) for upstream reference.
