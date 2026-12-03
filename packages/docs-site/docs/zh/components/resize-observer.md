---
page: TsResizeObserver
title: 尺寸观察
prev: /guide/quick-start
---

# 尺寸观察 · TsResizeObserver

> TypeScript 原生实现 of Element Plus `TsResizeObserver`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsResizeObserver } from 'ts-element-ui'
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
  <TsResizeObserver></TsResizeObserver>
</template>

<script setup>
import { TsResizeObserver } from 'ts-element-ui'

// 尺寸观察 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `onResize` | `Function as PropType<(entry: ResizeObserverEntry) => void>` | — | ✅ | 尺寸变化回调 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `box` | `PropType<'border-box' \| 'content-box' \| 'device-pixel-content-box'>` | 'content-box' | — | ResizeObserver options */ |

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

本组件实现了 Element Plus 的 `TsResizeObserver` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/resize-observer.html) for upstream reference.
