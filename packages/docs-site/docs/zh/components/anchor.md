---
page: TsAnchor
title: 锚点
prev: /guide/quick-start
---

# 锚点 · TsAnchor

> TypeScript 原生实现 of Element Plus `TsAnchor`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsAnchor } from 'ts-element-ui'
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
  <TsAnchor></TsAnchor>
</template>

<script setup>
import { TsAnchor } from 'ts-element-ui'

// 锚点 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `container` | `String` | '' | — |  |
| `offset` | `Number` | 0 | — |  |
| `boundsShape` | `[Object` | '' | — |  |
| `showAnimation` | `String` | '' | — |  |
| `hashNavigation` | `Boolean` | false | — |  |
| `scrollContainer` | `String` | '' | — |  |
| `class` | `[String` | '' | — |  |
| `style` | `[String` | '' | — |  |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |
| `click` |  |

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

本组件实现了 Element Plus 的 `TsAnchor` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/anchor.html) for upstream reference.
