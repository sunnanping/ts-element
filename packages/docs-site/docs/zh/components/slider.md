---
page: TsSlider
title: 滑块
prev: /guide/quick-start
---

# 滑块 · TsSlider

> TypeScript 原生实现 of Element Plus `TsSlider`.

## 特性

- ✅ 完整 TypeScript 支持
- ✅ 零运行时依赖 (except Vue 3)
- ✅ API compatible with Element Plus
- ✅ 支持暗黑模式

## 安装

```ts
import { TsSlider } from 'ts-element-ui'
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
  <TsSlider></TsSlider>
</template>

<script setup>
import { TsSlider } from 'ts-element-ui'

// 滑块 — replace with real props for your use case
</script>
```
:::

## 属性

| Name | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| `modelValue` | `[Number` | 0 | — | 绑定值 */ |
| `min` | `Number` | 0 | — | 最小值 */ |
| `max` | `Number` | 100 | — | 最大值 */ |
| `step` | `Number` | 1 | — | 步长 */ |
| `range` | `Boolean` | false | — | 是否为范围选择 */ |
| `showInput` | `Boolean` | false | — | 是否显示输入框 */ |
| `showStops` | `Boolean` | false | — | 是否显示间断点 */ |
| `marks` | `Object as PropType<SliderMarks>` | () => ({}) | — | 标记 */ |
| `disabled` | `Boolean` | false | — | 是否禁用 */ |
| `tooltipVisible` | `Boolean` | undefined | — | 是否显示 tooltip */ |
| `placement` | `PropType<'top' \| 'bottom'>` | 'top' | — | tooltip 位置 */ |
| `class` | `[String` | '' | — | 自定义类名 */ |

## 事件

| Name | Description |
|------|-------------|
| `input` |  |
| `change` |  |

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

本组件实现了 Element Plus 的 `TsSlider` API. 详见 [Element Plus docs](https://element-plus.org/en-US/component/slider.html) for upstream reference.
