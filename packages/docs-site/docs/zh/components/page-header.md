---
page: TsPageHeader
title: 页头
prev: /guide/quick-start
---

# 页头 · TsPageHeader

> TypeScript 原生实现 of Element Plus `TsPageHeader`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsPageHeader } from 'ts-element-ui'
```

Or register globally:

```ts
import TSElement from 'ts-element-ui'
app.use(TSElement)
```

## 基础用法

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

## 属性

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

## 事件

| Name | Description |
|------|-------------|
| `back` |  |

## 插槽

| Name | Description |
|------|-------------|
| `default` | Default content slot |

## 样式定制

All components use CSS variables for theming. Override via:

```css
:root { --ts-color-primary: #3b82f6; }
html.dark { --ts-color-primary: #60a5fa; }
```

## API 兼容性

本组件实现了 Element Plus 的 `TsPageHeader` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/page-header.html) for upstream reference.
