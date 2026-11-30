---
page: TsLink
title: 链接
prev: /guide/quick-start
---

# 链接 · TsLink

> TypeScript-first implementation of Element Plus `TsLink`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsLink } from 'ts-element'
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
  <TsLink></TsLink>
</template>

<script setup>
import { TsLink } from 'ts-element'

// 链接 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `type` | `PropType<LinkType>` | 'primary' | — |  |
| `underline` | `PropType<LinkUnderline>` | 'hover' | — |  |
| `disabled` | `Boolean` | false | — |  |
| `href` | `String` | '' | — |  |
| `target` | `String` | '_self' | — |  |
| `icon` | `String` | '' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `click` |  |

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

This component implements the Element Plus `TsLink` API. See the [Element Plus docs](https://element-plus.org/en-US/component/link.html) for upstream reference.
