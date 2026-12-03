---
page: TsScrollbar
title: 滚动条
prev: /guide/quick-start
---

# 滚动条 · TsScrollbar

> TypeScript 原生实现 of Element Plus `TsScrollbar`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsScrollbar } from 'ts-element-ui'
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
  <TsScrollbar></TsScrollbar>
</template>

<script setup>
import { TsScrollbar } from 'ts-element-ui'

// 滚动条 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `height` | `[String` | undefined | — |  |
| `maxHeight` | `[String` | undefined | — |  |
| `native` | `Boolean` | false | — |  |
| `wrapStyle` | `[String` | '' | — |  |
| `noresize` | `Boolean` | false | — |  |
| `tag` | `String` | 'div' | — |  |

## 事件

*暂无事件.*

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

本组件实现了 Element Plus 的 `TsScrollbar` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/scrollbar.html) for upstream reference.
