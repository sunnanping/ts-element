---
page: TsBorder
title: 边框
prev: /guide/quick-start
---

# 边框 · TsBorder

> TypeScript 原生实现 of Element Plus `TsBorder`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsBorder } from 'ts-element-ui'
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
  <TsBorder></TsBorder>
</template>

<script setup>
import { TsBorder } from 'ts-element-ui'

// 边框 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `direction` | `PropType<BorderDirection>` | 'all' | — | 边框方向 */ |
| `lineStyle` | `PropType<BorderLineStyle>` | 'solid' | — | 线条风格 */ |
| `width` | `Number` | 1 | — | 线条宽度 px */ |
| `color` | `String` | '#e4e7ed' | — | 线条颜色 */ |
| `show` | `Boolean` | true | — | 控制显隐（v-model:show） */ |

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

本组件实现了 Element Plus 的 `TsBorder` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/border.html) for upstream reference.
