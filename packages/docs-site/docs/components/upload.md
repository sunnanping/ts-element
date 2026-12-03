---
page: TsUpload
title: 上传
prev: /guide/quick-start
---

# 上传 · TsUpload

> TypeScript-first implementation of Element Plus `TsUpload`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsUpload } from 'ts-element-ui'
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
  <TsUpload></TsUpload>
</template>

<script setup>
import { TsUpload } from 'ts-element-ui'

// 上传 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `action` | `String` | '' | — |  |
| `multiple` | `Boolean` | false | — |  |
| `drag` | `Boolean` | false | — |  |
| `autoUpload` | `Boolean` | true | — |  |
| `showFileList` | `Boolean` | true | — |  |
| `limit` | `Number` | 0 | — |  |
| `accept` | `String` | '' | — |  |
| `headers` | `Object as PropType<Record<string` | () => ({}) | — |  |
| `data` | `Object as PropType<Record<string` | () => ({}) | — |  |
| `name` | `String` | 'file' | — |  |
| `method` | `PropType<UploadHttpMethod>` | 'POST' | — |  |

## Emits

| Name | Description |
|------|-------------|
| `success` |  |
| `error` |  |
| `progress` |  |
| `change` |  |
| `remove` |  |
| `exceed` |  |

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

This component implements the Element Plus `TsUpload` API. See the [Element Plus docs](https://element-plus.org/en-US/component/upload.html) for upstream reference.
