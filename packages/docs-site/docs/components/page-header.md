---
page: TsPageHeader
title: 页头
prev: /guide/quick-start
---

# 页头 · TsPageHeader

> TypeScript-first implementation of Element Plus `TsPageHeader`.

## Features

- ✅ Full TypeScript support
- ✅ Zero runtime dependencies (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ Dark mode ready

## Installation

```ts
import { TsPageHeader } from 'ts-element-ui'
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
  <TsPageHeader></TsPageHeader>
</template>

<script setup>
import { TsPageHeader } from 'ts-element-ui'

// 页头 — replace with real props for your use case
</script>
```
:::

## Props

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `title` | `String` | '' | — | 标题 */ |
| `content` | `String` | '' | — | 内容描述（中间） */ |
| `subtitle` | `String` | '' | — | 副标题 */ |
| `extra` | `String` | '' | — | 右侧额外内容 */ |
| `avatar` | `String` | '' | — | 头像 */ |
| `tags` | `Array as PropType<PageHeaderTag[]>` | () => [] | — | 标签 */ |
| `breadcrumb` | `Array as PropType<PageHeaderBreadcrumbItem[]>` | () => [] | — | 面包屑 */ |
| `hidden` | `Boolean` | false | — | 隐藏左侧区域（面包屑+返回+标题+副标题） */ |

## Emits

| Name | Description |
|------|-------------|
| `back` |  |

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

This component implements the Element Plus `TsPageHeader` API. See the [Element Plus docs](https://element-plus.org/en-US/component/page-header.html) for upstream reference.
