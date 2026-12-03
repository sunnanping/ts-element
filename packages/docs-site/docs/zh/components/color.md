---
page: TsColor
title: 颜色块
prev: /guide/quick-start
---

# 颜色块 · TsColor

> TypeScript 原生实现 of Element Plus `TsColor`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsColor } from 'ts-element-ui'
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
  <TsColor></TsColor>
</template>

<script setup>
import { TsColor } from 'ts-element-ui'

// 颜色块 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `color` | `String` | '#ffffff' | — | HEX 颜色值 */ |
| `size` | `Number` | 48 | — | 色块尺寸 px */ |
| `showBorder` | `Boolean` | true | — | 是否展示边框 */ |
| `rounded` | `Boolean` | false | — | 是否圆角 */ |
| `colorFormat` | `PropType<ColorFormat>` | 'hex' | — | 颜色展示格式 */ |
| `showLabel` | `Boolean` | false | — | 是否展示颜色文案 */ |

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

本组件实现了 Element Plus 的 `TsColor` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/color.html) for upstream reference.
