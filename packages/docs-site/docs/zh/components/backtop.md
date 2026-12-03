---
page: TsBacktop
title: 回到顶部
prev: /guide/quick-start
---

# 回到顶部 · TsBacktop

> TypeScript 原生实现 of Element Plus `TsBacktop`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsBacktop } from 'ts-element-ui'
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
  <TsBacktop></TsBacktop>
</template>

<script setup>
import { TsBacktop } from 'ts-element-ui'

// 回到顶部 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `visibilityHeight` | `Number` | 200 | — |  |
| `right` | `String` | '40px' | — |  |
| `bottom` | `String` | '40px' | — |  |
| `zIndex` | `Number` | 2000 | — |  |
| `icon` | `String` | 'ts-icon-top' | — |  |
| `target` | `String` | '' | — |  |

## 事件

| Name | Description |
|------|-------------|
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

本组件实现了 Element Plus 的 `TsBacktop` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/backtop.html) for upstream reference.
