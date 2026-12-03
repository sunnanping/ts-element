---
page: TsWatermark
title: 水印
prev: /guide/quick-start
---

# 水印 · TsWatermark

> TypeScript 原生实现 of Element Plus `TsWatermark`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsWatermark } from 'ts-element-ui'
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
  <TsWatermark></TsWatermark>
</template>

<script setup>
import { TsWatermark } from 'ts-element-ui'

// 水印 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `content` | `[String` | 'TSElement' | — |  |
| `width` | `Number` | 120 | — |  |
| `height` | `Number` | 64 | — |  |
| `rotate` | `Number` | -22 | — |  |
| `zIndex` | `Number` | 9 | — |  |
| `image` | `String` | '' | — |  |
| `font` | `Object as PropType<WatermarkFont>` | () => ({}) | — |  |
| `gap` | `Array as unknown as PropType<[number` | () => [100 | — |  |
| `offset` | `Array as unknown as PropType<[number` | () => [0 | — |  |
| `global` | `Boolean` | false | — |  |
| `fullscreen` | `Boolean` | false | — |  |
| `class` | `[String` | '' | — |  |
| `style` | `[String` | '' | — |  |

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

本组件实现了 Element Plus 的 `TsWatermark` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/watermark.html) for upstream reference.
