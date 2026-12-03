---
page: TsConfigProvider
title: 配置容器
prev: /guide/quick-start
---

# 配置容器 · TsConfigProvider

> TypeScript-first implementation of Element Plus `TsConfigProvider`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsConfigProvider } from 'ts-element-ui'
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
  <TsConfigProvider></TsConfigProvider>
</template>

<script setup>
import { TsConfigProvider } from 'ts-element-ui'

// 配置容器 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `locale` | `Object as PropType<Locale>` | undefined | — |  |
| `size` | `PropType<ConfigSize>` | 'default' | — |  |
| `zIndex` | `Number` | 2000 | — |  |
| `namespace` | `String` | 'ts' | — |  |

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

This component implements the Element Plus `TsConfigProvider` API. See the [Element Plus docs](https://element-plus.org/en-US/component/config-provider.html) for upstream reference.
