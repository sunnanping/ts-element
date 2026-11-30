---
page: TsStep
title: 步骤条
prev: /guide/quick-start
---

# 步骤条 · TsStep

> TypeScript-first implementation of Element Plus `TsStep`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsStep } from 'ts-element'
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
  <TsStep></TsStep>
</template>

<script setup>
import { TsStep } from 'ts-element'

// 步骤条 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `title` | `String` | '' | — |  |
| `description` | `String` | '' | — |  |
| `icon` | `[String` | '' | — |  |
| `status` | `PropType<StepStatus>` | '' | — |  |
| `active` | `Boolean` | true | — |  |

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

This component implements the Element Plus `TsStep` API. See the [Element Plus docs](https://element-plus.org/en-US/component/steps.html) for upstream reference.
