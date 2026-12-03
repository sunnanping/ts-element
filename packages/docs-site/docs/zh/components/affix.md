---
page: TsAffix
title: 固钉
prev: /guide/quick-start
---

# 固钉 · TsAffix

> TypeScript 原生实现 of Element Plus `TsAffix`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsAffix } from 'ts-element-ui'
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
  <TsAffix></TsAffix>
</template>

<script setup>
import { TsAffix } from 'ts-element-ui'

// 固钉 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `offsetTop` | `Number` | 0 | — |  |
| `offsetBottom` | `Number as PropType<number \| undefined>` | undefined | — |  |
| `target` | `String` | '' | — |  |
| `zIndex` | `Number` | 100 | — |  |
| `boundsShape` | `[Object` | '' | — |  |
| `hideAnimation` | `String` | '' | — |  |
| `showAnimation` | `String` | '' | — |  |
| `class` | `[String` | '' | — |  |
| `style` | `[String` | '' | — |  |

## 事件

| Name | Description |
|------|-------------|
| `change` |  |
| `scroll` |  |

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

本组件实现了 Element Plus 的 `TsAffix` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/affix.html) for upstream reference.
